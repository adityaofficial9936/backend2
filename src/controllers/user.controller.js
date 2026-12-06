import { asyncHandler } from "../../utils/asynchandler.js";
import { User } from "../models/user.model.js";
import {ApiError} from "../../utils/ApiError.js"
import {uploadOnCloudinary} from "../../utils/cloudinary.js"
import { ApiResponse } from "../../utils/ApiResponse.js";
import jwt from "jsonwebtoken";

const generateAccessAndRefereshToken = async (userId)=>{
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({validateBeforeSave: false});
    return {accessToken, refreshToken};

    
  } catch (error) {
    throw new ApiError(500, "something went wrong while generating the access and refresh token");

    
  }
}

const registerUser = asyncHandler(async (req, res, next) =>{


    // get user details form the frontend
    // validation- not empty, email format, password length, etc
    // check if user already exist inthe database  , username, email
    // check for images, check for avatar and cover image, if not then set default avatar and cover image
    // upload then cloudnary and get the url of the image and save it in the database , avatar
    // create user object and create entry in db
    // remove password and refresh token from response 
    // check for user creation
    // return res


    const {fullname, email, username, password} = req.body
    console.log("email:", email);
    // if(fullname === ""){
    //     throw new ApiError(400, "fullname is required");
    // }

  if(
    [fullname, email, username, password].some((field)=> field?.trim() === "")

  ){
    throw new ApiError(400, "All field are required");
  }

  const existedUser =  await User.findOne({
    $or: [{username}, {email}]
  })

  if(existedUser){
    throw new ApiError(409, "User already exist")
  }
console.log(req.files);
const avatarLocalPath =req.files?.avatar[0]?.path;
// const coverImageLocalPath = req.files?.coverImage[0]?.path; // 
// now we are using the classical method for checkin the coverImgaeLocacalpath is availabe in the req.body or not

let coverImageLocalPath;
if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0){
  coverImageLocalPath = req.files.coverImage[0].path;
}

if(!avatarLocalPath){
    throw new ApiError(400, "avatar file is required")
}



const avatar = await uploadOnCloudinary(avatarLocalPath);
const coverImage = await uploadOnCloudinary(coverImageLocalPath);

if(!avatar){
    throw new ApiError(400, "avatar file is required");
}
    // res.status(200).json({
    //     message: "aditya yadav you are the best developer in the world"
    // })


const user = await User.create({
    fullname,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    email,
    password,
    username:username.toLowerCase()

})

const createdUser =User.findById(user._id).select(
    "-password -refreshToken"
)

if(!createdUser){
    throw new ApiError(500, "something went wrong while registering the users");
}
return res.status(201).json(
    new ApiResponse(200, createdUser, "User registered successfully ")
);
});


const loginUser = asyncHandler(async (req, res, next)=>{

  const {email, username, password} = req.body;

  if(!username && !email){
    throw new ApiError(404, "username or email is required");
     
   
  }
  const isPasswordValid = await User.isPasswordCorrect(password)

  if(!isPasswordValid){
    throw new ApiError(401, "Invalid password"); 
  }
  const {accessToken, refreshToken} =   await generateAccessAndRefereshToken(user._id); 

  const loggedInUser = await User.findById(user._id).
  select("-password -refreshToken")

  const options = {
    httpOnly: true, // if i did this then the cookis can be update or modify only by the server not from the client side
     
    secure:true
  }
  return res.status(200)
  .cookie("accessToken", accessToken, options)
  .cookie("refreshToken", refreshToken, options)
  .json(
    new ApiResponse(
      200,
      {
        user:loggedInUser, accessToken,
        refreshToken
      },
      "User logged in successfully"
    )
  )
   
  })

  const logoutUser = asyncHandler(async(req, res, next)=>{
    await User.findByIdAndDelete(req.user._id,
      {
        $set:{
          refreshToken: undefined
        }
      },
      {
        new: true
      }
    )
    const options ={
      httpOnly: true,
      secure: true
    }
    return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User Logged out successfully"))
  })

  const refreshAccessToken = asyncHandler(async(req, res)=>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!incomingRefreshToken){
      throw new ApiError(401, "Refresh token is required or unauthorized access");

    }

   try {
    const decodedToken =  jwt.verify(incomingRefreshToken, 
       process.env.REFRESH_TOKEN_SECRET
     )
 
     const user = await User.findById(decodedToken?._id)
 
     if(!user){
       throw new ApiError(401, "Invalid refresh Token");
     }
     if(incomingRefreshToken != user?.refreshToken){
       throw new ApiError(401, "Refresh Token is expired or used");
     }
     const options = {
       httpOnly: true,
       secure: true
     }
     await generateAccessAndRefereshToken(user._id)
     return res.status(200)
     .cookie("accessToken", accessToken, options)
     .cookie("refreshToeken", newRefreshToken,options)
     .json(
       new ApiResponse(
         200,
         {
           accessToken, refreshToken: newRefreshToken },
           "Access Toekn Refreshhed succesfully" 
       )
     )
   } catch (error) {
    throw new ApiError(401, error?.message ||
      "Invalid refresh token"
    )
    
   }
  })


export {registerUser, loginUser, logoutUser, refreshAccessToken}; 