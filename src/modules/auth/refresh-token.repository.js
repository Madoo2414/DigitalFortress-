import RefreshToken from "./refresh-token.model.js";

const create = async (tokenData) => {
  return RefreshToken.create(tokenData);
};

const findByTokenHash = async (tokenHash, userId = null) => {
  const query = {
    tokenHash,
    expiresAt: { $gt: new Date() },
    revokedAt: null,
  };

  if (userId) {
    query.user = userId;
  }

  return RefreshToken.findOne(query).select("+tokenHash");
};

const revoke = async (tokenId) => {
  return RefreshToken.findByIdAndUpdate(
    tokenId,
    {
      revokedAt: new Date(),
    },
    {
      new: true,
    },
  );
};

const revokeIfActive = async (tokenId) => {
  return RefreshToken.findOneAndUpdate(
    {
      _id: tokenId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    {
      new: true,
    },
  );
};

const revokeAllForUser = async (userId) => {
  return RefreshToken.updateMany(
    {
      user: userId,
      revokedAt: null,
    },
    {
      revokedAt: new Date(),
    },
  );
};

const refreshTokenRepository = {
  create,
  findByTokenHash,
  revoke,
  revokeAllForUser,
  revokeIfActive,
};

export default refreshTokenRepository;
