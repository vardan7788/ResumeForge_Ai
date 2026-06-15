import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../middleware/authMiddleware.js';
import mongoose from 'mongoose';

// In-memory user store if MongoDB is offline
const mockUsers = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide all fields' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (isDbConnected()) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ error: 'User already exists' });
      }

      const user = await User.create({
        name,
        email,
        password: hashedPassword
      });

      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);

      return res.status(201).json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
      });
    } else {
      // In-memory Fallback
      const userExists = mockUsers.find(u => u.email === email.toLowerCase());
      if (userExists) {
        return res.status(400).json({ error: 'User already exists (Mock Database)' });
      }

      const mockUser = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        createdAt: new Date()
      };
      
      mockUsers.push(mockUser);
      console.log(`[MockDB] User registered: ${mockUser.email}`);

      const accessToken = generateAccessToken(mockUser._id);
      const refreshToken = generateRefreshToken(mockUser._id);

      return res.status(201).json({
        user: {
          id: mockUser._id,
          name: mockUser.name,
          email: mockUser.email
        },
        accessToken,
        refreshToken,
        isMock: true
      });
    }
  } catch (error) {
    console.error('[AuthController] Register error:', error);
    res.status(500).json({ error: 'Server registration error' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter email and password' });
    }

    if (isDbConnected()) {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);

      return res.json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
      });
    } else {
      // In-memory Fallback
      const user = mockUsers.find(u => u.email === email.toLowerCase());
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials (Mock Database)' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);

      return res.json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken,
        isMock: true
      });
    }
  } catch (error) {
    console.error('[AuthController] Login error:', error);
    res.status(500).json({ error: 'Server login error' });
  }
};

export const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    if (isDbConnected()) {
      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const newAccessToken = generateAccessToken(user._id);
      return res.json({ accessToken: newAccessToken });
    } else {
      // In-memory Fallback
      const user = mockUsers.find(u => u._id === decoded.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const newAccessToken = generateAccessToken(user._id);
      return res.json({ accessToken: newAccessToken });
    }
  } catch (error) {
    console.error('[AuthController] Refresh error:', error);
    res.status(500).json({ error: 'Server token refresh error' });
  }
};

export const logout = (req, res) => {
  // Client handles clearing localStorage tokens
  res.json({ message: 'Logged out successfully' });
};
