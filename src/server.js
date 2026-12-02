const app = require('./app');
const { host, port } = require('./config');
app.listen(port, host, () => console.log('http://' + host + ':' + port));
