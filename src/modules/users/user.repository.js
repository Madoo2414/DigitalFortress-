import User from "./user.model.js";

const create = async (userData) => {
  return User.create(userData);
};

const findByEmail = async (email) => {
  return User.findOne({ email });
};

const findById = async (userId) => {
  return User.findById(userId);
};

const updateEmailVerificationToken = async (userId, tokenHash, expiresAt) => {
  return User.findByIdAndUpdate(
    userId,
    {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: expiresAt,
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

const findByEmailVerificationToken = async (tokenHash) => {
  return User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
    isEmailVerified: false,
  }).select("+emailVerificationTokenHash +emailVerificationExpires");
};

const verifyEmail = async (userId) => {
  return User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isEmailVerified: true,
      },
      $unset: {
        emailVerificationTokenHash: "",
        emailVerificationExpires: "",
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

const findByEmailWithPassword = async (email) => {
  return User.findOne({ email }).select("+password");
};

const updatePasswordResetToken = async (userId, tokenHash, expiresAt) => {
  return User.findByIdAndUpdate(
    userId,
    {
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: expiresAt,
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

const findByPasswordResetToken = async (tokenHash) => {
  return User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires");
};

const resetPassword = async (userId, tokenHash, hashedPassword) => {
  return User.findOneAndUpdate(
    {
      _id: userId,
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    },
    {
      $set: {
        password: hashedPassword,
      },
      $unset: {
        passwordResetTokenHash: "",
        passwordResetExpires: "",
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

const userRepository = {
  create,
  findByEmail,
  findById,
  updateEmailVerificationToken,
  findByEmailVerificationToken,
  verifyEmail,
  findByEmailWithPassword,
  resetPassword,
  updatePasswordResetToken,
  findByPasswordResetToken,
};

export default userRepository;
