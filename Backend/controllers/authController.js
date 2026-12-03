const User = require('../models/User');

const register = async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const user = await User.create({
      name: body.name,
      email: body.email,
      password: body.password,
    });

    return res.status(201).json({
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const login = async(req, res)=>{
    try{
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({msg: "Email must be registered first"})
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({msg:"Password is incorrect"})
        }
        const token = jwt.sign({id: user._id.toString(), role: user._role}, process.env.JWT_SECRET, {expiresIn: "1d"})
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
        })
        res.status(200).json({
            token: token,
            msg: "Login Successful",
            user:{
                id: user._id,
                name:user.name,
                email: user.email,
                role: user.role,
            }
        })
    } catch(error){
        return res.status(500).json({msg: "Registration Failed"})
    }
};
module.exports = { register, login };