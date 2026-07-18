import {createRepository} from './repository.js'; import {createApp} from './app.js';
const port=Number(process.env.PORT||3002); const repository=await createRepository(); createApp(repository).listen(port,'0.0.0.0',()=>console.log(JSON.stringify({level:'info',service:'patient-service',port})));
