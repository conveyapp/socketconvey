const express = require("express");
const app = express();
const fetch = require('node-fetch');
const server = require("http").createServer(app);
const io = require('socket.io')(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    transports: ["websocket", "polling"]
});

//git add .
//git commit -am "make it better"
//git push heroku master

//https://socketconvey-b6f8fc94e39d.herokuapp.com/
const port = process.env.PORT || 3000;
//const port  =  3000;
app.get('/', (req, res) => res.send('holo heroku SpaceHouse'));

this.users = [];
io.on("connection", socket => {
    console.log('SOCKET CONNECTED', socket.id);

    //RECIBE INFORMACION DEL USUARIO
    socket.on("usuario", usr => {
        //delete this.users[usr];
        console.log('EVENT usuario', usr, 'socketId', socket.id);
        //console.log(usr, socket.id);
        this.users[usr] = socket.id;
        var conteo = this.users.length;
        console.log(conteo)
        console.log(this.users);
    });











    //ENVIA COTIZACION
    socket.on("CotSend", inf => {
        let idCliente = this.users[inf.cliente];
        io.to(idCliente).emit('CotRecibe');
    });
    //ENVIA PAGO
    socket.on("PaySend", inf => {
        console.log('se esta enviando un pago')
        console.log(inf.partner)
        let idCliente = this.users[inf.partner];
        console.log(idCliente)
        io.to(idCliente).emit('PayRecibe');
    });
    //CARGAR CARGA
    socket.on("CargarSend", inf => {
        console.log('Carga Cargada')
        console.log(inf.cliente)
        console.log(inf.idcarga)

        let idCliente = this.users[inf.cliente];
        io.to(idCliente).emit('CargarRecibe', {
            idcarga: inf.idcarga,
            estado: 'Cargada'
        });
    });
    //ESTADO CHANGE
    socket.on("EstadoChangeSend", inf => {
        console.log('Estado carga cambiado')
        let idCliente = this.users[inf.cliente];
        io.to(idCliente).emit('EstadoChangeRecibe', {
            idcarga: inf.idcarga,
            estado: inf.estado,
        });
    });
    //ENTREGAR CARGA
    socket.on("EntregarSend", inf => {
        let idCliente = this.users[inf.cliente];
        io.to(idCliente).emit('EntregarRecibe', {
            idcarga: inf.idcarga,
            estado: 'Cargada'
        });
    });
    //ENVIO DE MENSAJE
    socket.on("SendMensaje", inf => {
        console.log('SendMensaje')
        console.log(inf)
        let idCliente = this.users[inf.para];
        io.to(idCliente).emit('RecibeMensaje', {
            idmensaje: inf.idmensaje,
            idcarga: inf.idcarga,

            sender: inf.sender,
            sendern: inf.sendern,

            reciber: inf.reciber,
            recibern: inf.recibern,

            mensaje: inf.mensaje,
            fecha: inf.fecha,
            hora: inf.hora,

            // idmensaje: inf.idmensaje,
            // idcarga: inf.idcarga,
            // usuarioCorreo: inf.usuarioCorreo,
            // nombre: inf.nombre,
            // mensaje: inf.mensaje,
            // fecha: inf.fecha,
            // hora: inf.hora,
        });
    });

    // UBICACION PARTNER → BROADCAST GLOBAL
    socket.on('PartnerLocationSend', (data, ack) => {
        try {
            console.log('EVENT PartnerLocationSend from', socket.id, 'payload:', JSON.stringify(data));
            const clients = io.of('/').sockets.size;
            io.emit('PartnerLocationUpdate', data);
            console.log('Broadcast PartnerLocationUpdate to', clients, 'clients');
            if (typeof ack === 'function') {
                ack({ ok: true, t: Date.now() });
            }
        } catch (e) {
            console.error('ERROR PartnerLocationSend handler', e);
            if (typeof ack === 'function') {
                ack({ ok: false });
            }
        }
    });

















    // PARA LA DESCONEXION DE USUARIOS
    socket.on('disconnect', disco => {
        console.log('SOCKET DISCONNECT', socket.id, disco);
        function getKeyByValue(object, value) {
            return Object.keys(object).find(key => object[key] === value);
        }
        delete this.users[getKeyByValue(this.users, socket.id)];
        //console.log(this.users);
    });
});















//VIAJE LARGO AVISO CRON
// AvisarViajeLargo = (idcamionero, correocamionero, tokenpartner ) =>{

//     fetch('https://www.convey.cl/partner/viajelargo/AvisoMatchCron.php', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         idcamionero: idcamionero,
//         correocamionero: correocamionero,
//         tokenpartner: tokenpartner
//       })
//     })
//     .then(response => response.json())
//     .then(data => {
//       if (data === 'exito') {
//         console.log('Operación exitosa');
//       } else {
//         console.log('Operación no exitosa');
//       }
//     })
//     .catch((error) => {
//       console.error('Error:', error);
//     });
// }
// Hacer la solicitud POST
buscarMatchesViajeLArgo = () => {
    fetch('http://convey.cl/partner/viajelargo/SearchMatchesCron.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
    })
        .then(response => response.json())
        .then(viajesArray => {
            // Verificar si la respuesta es un array
            if (Array.isArray(viajesArray)) {
                // Recorrer el array y hacer console.log del valor correocliente
                viajesArray.forEach(viaje => {
                    console.log(viaje.correocamionero);
                    // avisar por el socket
                    let camioneroSocketId = this.users[viaje.correocamionero];
                    console.log(this.users)
                    if (camioneroSocketId) {
                        console.log('send')
                        io.to(camioneroSocketId).emit('nuevoViaje');
                    }
                    //Avisar por mail y notificacion
                    //AvisarViajeLargo(viaje.idcamionero, viaje.correocamionero, viaje.tokenpartner)
                });
            } else {
                console.log('No se encontraron viajes disponibles.');
            }
        })
        .catch(error => {
            console.error('Error al hacer la solicitud:', error);
        });
}
//setInterval(buscarMatchesViajeLArgo, 60000);
























server.listen(port, () => console.log("server running on port: " + port));