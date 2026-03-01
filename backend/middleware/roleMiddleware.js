// Role-based authorization middleware

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    //  user exists (token verified first)
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    //  user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access forbidden: insufficient permissions" });
    }

    next(); 
  };
};

module.exports = authorizeRoles;