import { createRepository } from './repository.js';
import { createApp } from './app.js';
const port = Number(process.env.PORT || 3001);
const repository = await createRepository();
const app = createApp(repository);
app.listen(port, '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', service: 'auth-service', port })));
