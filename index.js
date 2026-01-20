import express from 'express';
import * as soccerNet from "@danielruss/soccernet";
import * as clips from "@danielruss/clips";

let config_soccer = await soccerNet.configureSOCcerNet("3.0.0");
let clips_config = await clips.configureClips();

const app = express();

// this handles the bodies...
app.use(express.json());

// timer...
app.use((req, res, next) => {
    const start = process.hrtime(); // High-resolution real time

    // Listen for when the response is finished
    res.on('finish', () => {
        const diff = process.hrtime(start);
        const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(3);
        console.log(`${req.method} ${req.url} took ${timeInMs}ms`);
    });

    next();
});

app.get(['/soccer','/soccernet'],async (req,res) =>{
    // make all keys lowercase..
    const query = Object.keys(req.query).reduce((acc, key) => {
        acc[key.toLowerCase()] = req.query[key];
        return acc;
    }, {});

    // build the input
    let JobTitle = query.jobtitle || query.title || "";
    let JobTask  = query.jobtask  || query.task  || "";
    let n = Math.min(Math.max( parseInt(query.n) || 10,1),840)

    let input = {JobTitle,JobTask};
    if (Object.hasOwn(query,"id")) input.Id = query.id;

    let allowed_codingsystems = ['soc1980','noc2011'];
    allowed_codingsystems.forEach( (codingsystem) => {
        if (Object.hasOwn(query,codingsystem)){
            input[codingsystem] = query[codingsystem];
        }
    });
    
    let results = await soccerNet.runSOCcerPipeline(input,config_soccer,{n})

    res.json(results)
})

app.get('/clips',async (req,res) =>{
    // make all keys lowercase..
    const query = Object.keys(req.query).reduce((acc, key) => {
        acc[key.toLowerCase()] = req.query[key];
        return acc;
    }, {});

    
    let input = { 
        products_services: query.products || "",
        sic1987: query.sic1987 || ""
    }
    let n = Math.min(Math.max( parseInt(query.n) || 10,1),689)

    let results = await clips.runClipsPipeline(input,clips_config,{n:n});
    res.json(results)
})

const port = process.env.PORT || 8080;
app.listen(port,()=> console.log(`🚀 SOCcerNET API is running on port ${port}!`))