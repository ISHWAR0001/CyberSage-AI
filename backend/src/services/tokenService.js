const jwt = require("jsonwebtoken");

const generateAccessToken = (user) => {

  console.log(
    "ACCESS_TOKEN_EXPIRE =",
    process.env.ACCESS_TOKEN_EXPIRE
  );

  console.log(
    "JWT_ACCESS_SECRET =",
    process.env.JWT_ACCESS_SECRET
  );

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRE,
    }
  );
};

const generateRefreshToken = (user) => {

  console.log(
    "REFRESH_TOKEN_EXPIRE =",
    process.env.REFRESH_TOKEN_EXPIRE
  );

  console.log(
    "JWT_REFRESH_SECRET =",
    process.env.JWT_REFRESH_SECRET
  );

  return jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRE,
    }
  );
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};