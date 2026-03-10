/* ===================================
   INTERFACE — Auth Controller
   Translates HTTP request/response to use-case calls.
   No business logic here — only HTTP concerns.
   =================================== */

const jwt = require('jsonwebtoken');
const { RegisterUserUseCase } = require('../../../application/usecases/auth/RegisterUserUseCase');
const { LoginUserUseCase }    = require('../../../application/usecases/auth/LoginUserUseCase');

var registerUseCase = new RegisterUserUseCase();
var loginUseCase    = new LoginUserUseCase();

var AuthController = {

    register: async function (req, res) {
        try {
            var body = req.body;
            if (!body.email || !body.password || !body.firstName || !body.lastName) {
                return res.status(400).json({ error: 'Missing required fields: email, password, firstName, lastName' });
            }

            var user  = await registerUseCase.execute(body);
            var token = jwt.sign(
                { userId: user.userId },
                process.env.JWT_SECRET || 'secret_key',
                { expiresIn: '7d' }
            );

            res.status(201).json({
                message: 'User registered successfully',
                user:    user.toPublicJSON(),
                token:   token
            });
        } catch (err) {
            var status = err.message.includes('already') ? 409 : 500;
            res.status(status).json({ error: err.message });
        }
    },

    login: async function (req, res) {
        try {
            var body = req.body;
            if (!body.email || !body.password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }

            var user  = await loginUseCase.execute(body);
            var token = jwt.sign(
                { userId: user.userId || user.email },
                process.env.JWT_SECRET || 'secret_key',
                { expiresIn: '7d' }
            );

            res.json({ message: 'Login successful', user: user, token: token });
        } catch (err) {
            res.status(401).json({ error: err.message || 'Login failed' });
        }
    }
};

module.exports = { AuthController };
