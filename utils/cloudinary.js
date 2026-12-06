import {v2 as cloudinary} from "cloudinary";
import fs from "fs"; 
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath) =>{
    try{
        if(!localFilePath) return null
        // upload the fileon cloudinary
      const response = await  cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })  
        // file has been uploaded successfully
        // console.log("file is uploaded on cloudinary", response.url);
        fs.unlinkSync(localFilePath);
        return response; //
    }
    catch(error){
      console.error("Cloudinary upload failed", error);
        fs.unlinkSync(localFilePath) // remove the locally saved tempory file as the upload operation got failed
        return null;
    }
}

// cloudinary.v2.uploader.upload(
//   "https://upload.wikimedia.org/wikipedia/commons/a/ae/Olympic_flag.jpg",
//   { public_id: "olympic_flag" }, // Optional parameters

// // .then(result => {
// //   console.log("Upload successful:", result.secure_url);
// // })
// // .catch(error => {
// //   console.error("Upload failed:", error);
// // });

// function(error, result) {console.log(result , error)});

export {uploadOnCloudinary};
