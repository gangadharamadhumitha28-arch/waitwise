import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import * as v from '../validators/index.js';
import { HttpError, handle } from '../middleware/errors.js';

const session = (u) => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }), user: { name: u.name, email: u.email } });

export const register = handle(async (req, res) => {
  const { name, email, password } = v.register.parse(req.body);
  if (await User.exists({ email })) throw new HttpError(409, 'Email already registered');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});
export const login = handle(async (req, res) => {
  const { email, password } = v.login.parse(req.body);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
});
export const me = handle(async (req, res) => {
  const user = await User.findById(req.userId).select('name email');
  if (!user) throw new HttpError(401, 'Please log in');
  res.json(user);
});
