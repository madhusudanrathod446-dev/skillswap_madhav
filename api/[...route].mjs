import {handle} from '../server.mjs'

// Route both /api/swap and /api/account through one serverless function.
// Disable automatic body parsing so multipart note uploads remain readable.
export const config={api:{bodyParser:false}}
export default handle
