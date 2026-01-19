import { Request, Response } from "express"
import { PostService } from "./post.service"

const createPost = async (req:Request, res:Response)=>{
    try {
        const user = req.user;
        if(!user){
            return res.status (401).json({message: "Unauthorized"})
        }
        console.log(req.user)
        const result = await PostService.createPost(req.body, user.id as string)
        res.status(201).json(result)
    } catch (error) {
        res.status(400).json({message: "Error creating post", error})
    }
}

export const postController = {
    createPost
}