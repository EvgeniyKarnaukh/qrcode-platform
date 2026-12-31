import "server-only";
import {optionalEnv,requireEnv} from "@/modules/core/server";
import {makeStamp} from "../domain/stamp.ts";
export const bookingStamp=(slug:string)=>makeStamp(optionalEnv("DIGEST_SIGNING_SECRET")??"bookings:"+requireEnv("SUPABASE_SECRET_KEY"),"booking:"+slug);
