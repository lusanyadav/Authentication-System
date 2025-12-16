import jwt from "jsonwebtoken";

export const getAccessToken = async(payload) => {
    try {
        const accessToken = await jwt.sign(
          payload,
          process.env.ACCESS_SECRET_KEY,
          { expiresIn: process.env.ACCESS_TOKEN_TIME }
        );
        return accessToken;
    }
    catch (error) {
        console.log(error);
        throw new Error("Some error while creating an access token");
    }
}


export const getRefreshToken = async(payload) => { 
    try {
        const refreshToken = await jwt.sign(
          payload,
          process.env.REFRESH_SECRET_KEY,
          { expiresIn: process.env.REFRESH_TOKEN_TIME }
        );
        return refreshToken;
    }
    catch (error) {
        throw new Error("Some error while creating an refresh token");
    }
};

export const getCookiesPayload = () => {

    const payload = {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: parseInt(process.env.MAX_AGE) * 24 * 60 * 60 * 1000
    }

    return payload;
};


export const verifyRefreshToken = async (token) => {
  try {
    const isRefreshToken = await jwt.verify(
      token,
      process.env.REFRESH_SECRET_KEY,
    );
    return isRefreshToken;
  } catch (error) {
    throw new Error("Some error while verifying an refresh token");
  }
};

