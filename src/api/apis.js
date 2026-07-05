import { holdingApiData } from  '../mock_data/holdingApi.js'
import {captialGainApiData} from '../mock_data/captialGainApi.js'

export const holdingApi = async()=>{

    return new Promise((resolve)=>{
        setTimeout(()=>{
            resolve(holdingApiData);
        },2000);
    })

}

export const capitalGainApi = async()=>{
    return new Promise((resolve)=>{
        setTimeout(()=>{
            resolve(captialGainApiData);
        },1000);
    })
}