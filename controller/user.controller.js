import { User } from "../model/user.model.js";
import { comparePassword, getHashedPassword } from "../utils/hash.utils.js";
import {
  getAccessToken,
  getRefreshToken,
  getCookiesPayload,
  verifyRefreshToken,
} from "../utils/token.utils.js";

export const userRegister = async (req, res) => {
  try {
    let { name, email, password } = req.body;
    if (!name || !password || !email) {
      return res.status(400).json({
        statusCode: 400,
        status: false,
        message: "name, email or password are missing!",
      });
    }
    const user = await User.findOne({ email });

    if (user) {
      return res.status(409).json({
        statusCode: 409,
        status: false,
        message: "User already exists!",
      });
    }

    const hashedPassword = await getHashedPassword(password);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    const payload = {
      userId: newUser._id,
      email: newUser.email,
    };
    const accessToken = await getAccessToken(payload);
    const refreshToken = await getRefreshToken({ userId: newUser._id });
    const createCookies = getCookiesPayload(); // setting of cookies

    const expiresAt = new Date(
      Date.now() + parseInt(process.env.MAX_AGE) * 24 * 60 * 60 * 1000
    );

    await User.findByIdAndUpdate(newUser._id, {
      $push: {
        refreshToken: {
          token: refreshToken,
          expiresAt,
        },
      },
    });
    res.cookie("accessToken", accessToken, createCookies);
    res.cookie("refreshToken", refreshToken, createCookies);
    res.status(201).json({
      statusCode: 201,
      status: true,
      message: "User registered successfully!",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error",
    });
  }
};

export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        statusCode: 400,
        status: false,
        message: "email or password are missing",
      });
    }
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        statusCode: 404,
        status: false,
        message: "user does not exists",
      });
    }

    const isPasswordMatch = await comparePassword(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "Invalid password!",
      });
    }

    const payload = {
      userId: user._id,
      email: user.email,
    };
    const accessToken = await getAccessToken(payload);
    const refreshToken = await getRefreshToken({ userId: user._id });
    const createCookies = getCookiesPayload(); // setting of cookies

    const expiresAt = new Date(
      Date.now() + parseInt(process.env.MAX_AGE) * 24 * 60 * 60 * 1000
    );

    await User.findByIdAndUpdate(user._id, {
      $push: {
        refreshToken: {
          token: refreshToken,
          expiresAt,
        },
      },
    });
    res.cookie("accessToken", accessToken, createCookies);
    res.cookie("refreshToken", refreshToken, createCookies);

    res.status(201).json({
      statusCode: 201,
      status: true,
      message: "User logedin successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error in login controller",
    });
  }
};

export const refreshToken = async (req, res) => {

  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const isRefreshToken = await verifyRefreshToken(refreshToken);

    if (!isRefreshToken) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    

    const userId = isRefreshToken.userId;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "User does not exist",
      });
    }

    const getRefreshToken = user.refreshToken.find((t) => {
      return t.token === refreshToken;
    });

    if (!getRefreshToken) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    if (new Date(getRefreshToken.expiresAt) < new Date(Date.now())) {
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const payload = {
      userId: user._id,
      email: user.email,
    };

    const accessToken = await getAccessToken(payload);
    const createCookies = getCookiesPayload(); // setting of cookies

    res.cookie("accessToken", accessToken, createCookies);

    res.status(201).json({
      statusCode: 201,
      status: true,
      message: "New access token generated successfully"
    });

  }
  catch (error) {
    console.log(error);
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error in verify a refresh token",
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    
    if (!refreshToken) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const isRefreshToken = await verifyRefreshToken(refreshToken);

    if (!isRefreshToken) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const userId = isRefreshToken.userId;
    let user = await User.findById(userId);
    
    if (!user) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "User does not exist",
      });
    }

    const getRefreshToken = user.refreshToken.find((t) => {
      return t.token === refreshToken;
    });

    if (!getRefreshToken) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    user.refreshToken = user.refreshToken.filter((t) => {
      return t.token !== refreshToken;
    });

    await user.save();

    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");

    res.status(201).json({
      statusCode: 201,
      status: true,
      message: "User is logged out successfully"
    });

  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error in logout user",
    });
  }
};

export const logoutAllUser = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const isRefreshToken = await verifyRefreshToken(refreshToken);

    if (!isRefreshToken) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "please login",
      });
    }

    const userId = isRefreshToken.userId;
    let user = await User.findById(userId);

    if (!user) {
      res.clearCookie("refreshToken");
      res.clearCookie("accessToken");
      return res.status(401).json({
        statusCode: 401,
        status: false,
        message: "User does not exist",
      });
    }

    user.refreshToken = [];

    await user.save();

    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");

    res.status(201).json({
      statusCode: 201,
      status: true,
      message: "User is logged out from all devices successfully",
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error in logout all user",
    });
  }
};

export const publicRoute = (req, res) => {
  try {
    res.status(200).json({
      statusCode: 200,
      status: false,
      message: "List of products",
      data: [
        {
          id: 1,
          name: "Laptop",
        },
        {
          id: 1,
          name: "Mobile",
        },
        {
          id: 1,
          name: "Headphone",
        },
      ],
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error",
    });
  }
};

export const protectedRoute = (req, res) => {
  try {
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      status: false,
      message: "Internal Server Error",
    });
  }
};
