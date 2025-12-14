import bcrypt from "bcrypt";

export const getHashedPassword = async (password) => {
  try {
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.SALT_ROUND));
    return hashedPassword;
  }
  catch (error) {
    throw new Error("Error during hashing a password");
  }
};


export const comparePassword = async (password, hashedPassword) => {
  try {
    const isPasswordMatch = await bcrypt.compare(password, hashedPassword);
    return isPasswordMatch;

  }
  catch (error) {
    throw new Error("Error during comparing a password");
  }
};
