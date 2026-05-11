const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const sendWelcomeEmail =
  require("../utils/sendEmail");

// ================= SIGNUP =================

exports.signup = async (
  req,
  res
) => {

  try {

    const {
      firstName,
      email,
      password
    } = req.body;

    // VALIDATION

    if (
      !firstName ||
      !email ||
      !password
    ) {

      return res.status(400).json({

        message:
          "All fields are required ❌",
      });
    }

    // EMAIL FORMAT

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailRegex.test(
        email
      )
    ) {

      return res.status(400).json({

        message:
          "Invalid Email Format ❌",
      });
    }

    // PASSWORD CHECK

    if (
      password.length < 6
    ) {

      return res.status(400).json({

        message:
          "Password must be at least 6 characters ❌",
      });
    }

    // CHECK EMAIL

    db.query(

      "SELECT * FROM users WHERE email = ?",

      [email],

      async (
        err,
        result
      ) => {

        if (err) {

          console.log(err);

          return res.status(500).json({

            message:
              "Database Error ❌",
          });
        }

        // EMAIL EXISTS

        if (
          result.length > 0
        ) {

          return res.status(400).json({

            message:
              "Email already registered ❌",
          });
        }

        // HASH PASSWORD

        const hashedPassword =
          await bcrypt.hash(
            password,
            10
          );

        // INSERT USER

        db.query(

          "INSERT INTO users (first_name, email, password) VALUES (?, ?, ?)",

          [
            firstName,
            email,
            hashedPassword,
          ],

          async (err) => {

            if (err) {

              console.log(err);

              return res.status(500).json({

                message:
                  "Registration Failed ❌",
              });
            }

            // SEND EMAIL

            try {

              await sendWelcomeEmail(

                email,

                firstName
              );

              console.log(
                "Welcome Email Sent Successfully ✅"
              );

            } catch (
              emailError
            ) {

              console.log(
                emailError
              );
            }

            res.status(200).json({

              message:
                "Registration Successful ✅",
            });
          }
        );
      }
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({

      message:
        "Server Error ❌",
    });
  }
};

// ================= LOGIN =================

exports.login = (
  req,
  res
) => {

  const {
    email,
    password
  } = req.body;

  // VALIDATION

  if (
    !email ||
    !password
  ) {

    return res.status(400).json({

      message:
        "All fields are required ❌",
    });
  }

  // CHECK USER

  db.query(

    "SELECT * FROM users WHERE email = ?",

    [email],

    async (
      err,
      result
    ) => {

      if (err) {

        console.log(err);

        return res.status(500).json({

          message:
            "Database Error ❌",
        });
      }

      // USER NOT FOUND

      if (
        result.length === 0
      ) {

        return res.status(400).json({

          message:
            "Invalid Email ❌",
        });
      }

      const user =
        result[0];

      // PASSWORD CHECK

      const match =
        await bcrypt.compare(

          password,

          user.password
        );

      if (!match) {

        return res.status(400).json({

          message:
            "Wrong Password ❌",
        });
      }

      // TOKEN

      const token =
        jwt.sign(

          {
            id: user.id,

            email:
              user.email,
          },

          process.env
            .JWT_SECRET,

          {
            expiresIn:
              "7d",
          }
        );

      // SUCCESS

      res.status(200).json({

        message:
          "Login Successful ✅",

        token,

        name:
          user.first_name,

        email:
          user.email,
      });
    }
  );
};

// ================= DELETE ACCOUNT =================

exports.deleteAccount = (
  req,
  res
) => {

  const { email } =
    req.body;

  // VALIDATION

  if (!email) {

    return res.status(400).json({

      message:
        "Email Required ❌",
    });
  }

  // DELETE USER

  db.query(

    "DELETE FROM users WHERE email = ?",

    [email],

    (err, result) => {

      if (err) {

        console.log(err);

        return res.status(500).json({

          message:
            "Delete Failed ❌",
        });
      }

      // NO USER FOUND

      if (
        result.affectedRows === 0
      ) {

        return res.status(404).json({

          message:
            "User Not Found ❌",
        });
      }

      // SUCCESS

      res.status(200).json({

        message:
          "Account Deleted Successfully ✅",
      });
    }
  );
};