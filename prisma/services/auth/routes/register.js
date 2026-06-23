import {login, register} from "../controllers/register.js";
import express from "express";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

export {router};
