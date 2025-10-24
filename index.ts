import express, {Request, Response} from "express";

import axios from "axios";


type LD = {

  id: number;

  filmName: string;

  rotationType: "CAV" | "CLV",

  region: string,

  lenghtMinutes: number,

  videoFormat: "NTSC" | "PAL"

};


const app = express();

app.use(express.json());

let discos: LD[] = [

  { id: 123, filmName: "La princesa prometida", rotationType: "CAV", region: "Albacete", lenghtMinutes: 190, videoFormat: "NTSC" },

  { id: 456, filmName: "El buenn patron", rotationType: "CLV", region: "Madrid", lenghtMinutes: 170, videoFormat: "PAL" },

];


// ESTA ES LA PARTE GET

app.get("/ld", (_req: Request, res: Response) => {


  res.json(discos);

});



app.get("/ld/:id", (req: Request, res: Response) => {


  const id = Number(req.params.id);


  const LD = discos.find((t) => t.id === id);


  if (!LD) {


    return res.status(404).json({ message: "Disco no encontrado" });


  }


  res.json(LD);


});



// ESTA ES LA PARTE DEL POST


app.post("/ld", (req: Request, res: Response) => {

  const {id, filmName, rotationType, region, lenghtMinutes, videoFormat} = req.body;


  const newid = Date.now();


  const newLD: LD = { id: newid, filmName, rotationType, region, lenghtMinutes, videoFormat};


  discos.push(newLD);


  res.status(201).json(newLD);

});


// ESTA ES LA PARTE DEL DELETE


app.delete("/ld/:id", (req: Request, res: Response) => {

  const id = Number(req.params.id);


  const index = discos.findIndex((t) => t.id === id);

  if (index === -1) {


    return res.status(404).json({ message: "Errror 404" });

  }


  const deleted = discos.splice(index, 1)[0];


  res.json({ message: "El disco ha sido eliminado", team: deleted });


});


// CONECTAR CON EL SERVIDOR Y ESPERAR UN SEGUNDO

const server = app.listen( () => {

  console.log(`Servidor en http://localhost:3000`);

  setTimeout(() => {

    testApi().catch((err) => console.error("Error en testApi:", err));

  }, 1000);

});




// AXIOS Y EL CLIENTE

async function testApi() {

  const base = `http://localhost:3000`;

  console.log("\n  EMPIEZA EL TEST SOBRE el api \n");

  try {

    // LISTA INCIAL POR CONSOLA

    const res1 = await axios.get<LD[]>(`${base}/ld`);

    console.log("TODOS LOS DISCOS:", res1.data);




    // CREAR UN NUEVO DISCO

    const newLDPayload = {id:1, filmName:"hola", rotationType: "CAV", region:"micasa", lenghtMinutes: 2, videoFormat:"NTSC"};

    const resPost = await axios.post<LD>(`${base}/ld`, newLDPayload);

    const createdLD = resPost.data;

    console.log("\n Disco creado:", createdLD);
    




    // VOLVER A OBTENER TODOS LOS EQUIPOS

    const res2 = await axios.get<LD[]>(`${base}/ld`);



    console.log("\n Lista anteiror: ", res2.data);





    // ELIMINAR EQUIPO


    const deleteRes = await axios.delete(`${base}/ld/:id/${createdLD.id}`);

    console.log("\n EQUIPO ELIMINADO:", deleteRes.data);


   // LISTA FINAL

     const resFinal = await axios.get<LD[]>(`${base}/discos`);

    console.log(" Esta es la lista final: ", resFinal.data);


  } catch (err: any) {


    if (err.response) {

      
      console.error("Petición mala Error:", err.response.status, err.response.data);

    }

  } finally {

    
    server.close(() => {

      console.log("SE CIERRA EL SERVIDOR");

    });

  }

}
