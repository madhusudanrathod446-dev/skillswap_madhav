import {rolldown} from 'rolldown'
const pack=await rolldown({input:'src/main.jsx',platform:'browser',transform:{jsx:{runtime:'automatic'},define:{'process.env.NODE_ENV':'"production"'}}})
await pack.write({file:'public/app.js',format:'iife',minify:true})
