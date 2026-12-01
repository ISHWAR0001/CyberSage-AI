const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    pendingEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    emailChangeTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    emailChangeTokenExpiry: {
      type: Date,
      default: null,
    },

    password: {
      type: String,
      select: false,
      required: function () {
        return this.authProvider === "local";
      },
      minlength: 6,
    },

    // RBAC authorization role — do not confuse with professionalRole
    role: {
      type: String,
      enum: ["admin", "analyst", "viewer"],
      default: "viewer",
    },

    professionalRole: {
      type: String,
      enum: [
        "Student",
        "Developer",
        "Security Analyst",
        "Penetration Tester",
        "Security Researcher",
        "IT Professional",
        "Other",
      ],
      required: true,
      trim: true,
    },

    otherProfessionalRole: {
      type: String,
      trim: true,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationToken: {
      type: String,
      default: null,
    },

    verificationTokenExpiry: {
      type: Date,
      default: null,
    },

    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpiry: {
      type: Date,
      default: null,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    googleId: {
      type: String,
      default: null,
    },

    failedLoginAttempts: {
      type: Number,
      default: 0,
    },

    lockUntil: {
      type: Date,
      default: null,
    },

    notificationPreferences: {
      email: {
        type: Boolean,
        default: true,
      },
      security: {
        type: Boolean,
        default: true,
      },
      inApp: {
        type: Boolean,
        default: true,
      },
    },

    twoFactorAuth: {
      enabled: {
        type: Boolean,
        default: false,
      },

      secret: {
        type: String,
        default: null,
        select: false,
      },

      pendingSecret: {
        type: String,
        default: null,
        select: false,
      },

      recoveryCodes: {
        type: [String],
        default: [],
        select: false,
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
