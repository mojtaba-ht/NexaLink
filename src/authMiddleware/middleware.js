import jwt from "jsonwebtoken"

const authenticateToken = (req, res, next) =>{
    try{
        // Get the authorized header
        const authHeader = req.headers.authorization

        // checking whether the token was provided
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message: "Access denied. please log in."
            })
        }

        // Extracting the token
        const token = authHeader.split(" ")[1]

        // Verify the token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        // attach user information to the request
        req.user = decoded

        console.log("Decoded token:", decoded);
        console.log("User attached to request:", req.user);

        // Allow the request to continue
        next()
    } catch(error){
        return res.status(401).json({
            message: "Invalid or expired token"
        })
    }
}

export default authenticateToken