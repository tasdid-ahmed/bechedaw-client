import { z } from "zod";

// Same rules as the server.
const MOBILE = "(\\+?88)?01[3-9]\\d{8}";
const MOBILE_ERROR = "Enter a valid mobile number, for example 01712345678";
const withoutSpaces = z.string().transform((value) => value.replace(/[\s-]/g, ""));

export const mobileNumber = withoutSpaces.pipe(z.string().regex(new RegExp(`^${MOBILE}$`), MOBILE_ERROR));
export const optionalMobileNumber = withoutSpaces.pipe(z.string().regex(new RegExp(`^(${MOBILE})?$`), MOBILE_ERROR));
