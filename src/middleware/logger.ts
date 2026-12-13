import type { NextFunction, Request, Response } from "express";
import fs from "fs"

const logger = function (req: Request, res: Response, next: NextFunction) {

    
const log=`method: ${req.method},URL: ${req.url} ,date:${new Date().toISOString()}`

fs.appendFile("logger.txt",log,(err)=>{
  if(err){
    console.log("error in writing log file",err)
  }
})
  console.log('LOGGED');
  next();
};

export default logger;