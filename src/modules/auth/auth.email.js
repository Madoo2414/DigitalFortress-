const buildVerificationEmail = ({
  fullName,
  verificationUrl,
  verificationToken,
}) => {
  const safeName = fullName.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

  const html = `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 0 auto;
      padding: 32px;
      color: #222;
    ">
      <h1 style="color: #2563eb;">Welcome to Fortress!</h1>

      <p>Hello ${safeName},</p>

      <p>
        Thank you for creating your Fortress account.
        Please verify your email address to activate your account.
      </p>

      <a
        href="${verificationUrl}"
        style="
          display: inline-block;
          padding: 14px 24px;
          background-color: #2563eb;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
          font-weight: bold;
        "
      >
        Verify Email Address
      </a>

      <p style="margin-top: 24px;">
        This verification link expires in 15 minutes.
      </p>

      <p>
        For API testing, you can copy this verification token:
      </p>

      <p style="
        padding: 12px;
        background-color: #f3f4f6;
        word-break: break-all;
      ">
        ${verificationToken}
      </p>

      <p style="color: #666; font-size: 13px;">
        If you did not create this account, you can ignore this email.
      </p>
    </div>
  `;

  const text = `
Welcome to Fortress, ${fullName}!

Please verify your email address using this link:
${verificationUrl}

Your verification token:
${verificationToken}

This token expires in 15 minutes.

If you did not create this account, ignore this email.
  `.trim();

  return {
    subject: "Fortress - Verify Your Email Address",
    html,
    text,
  };
};

const buildPasswordResetEmail = ({ fullName, resetUrl }) => {
  const safeName = fullName.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

  const html = `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 0 auto;
      padding: 32px;
      color: #222;
    ">
      <h1 style="color: #2563eb;">Fortress Password Reset</h1>

      <p>Hello ${safeName},</p>

      <p>
        We received a request to reset your password.
        Click the button below to continue.
      </p>

      <a
        href="${resetUrl}"
        style="
          display: inline-block;
          padding: 14px 24px;
          background-color: #2563eb;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
          font-weight: bold;
        "
      >
        Reset Password
      </a>

      <p style="margin-top: 24px;">
        This link expires in 15 minutes.
      </p>

      <p style="color: #666; font-size: 13px;">
        If you did not request a password reset,
        you can safely ignore this email.
      </p>
    </div>
  `;

  const text = `
Hello ${fullName},

We received a request to reset your password.

Use this link to reset your password:
${resetUrl}

This link expires in 15 minutes.

If you did not request a password reset, ignore this email.
  `.trim();

  return {
    subject: "Fortress - Reset Your Password",
    html,
    text,
  };
};

export { buildPasswordResetEmail };
export default buildVerificationEmail;
