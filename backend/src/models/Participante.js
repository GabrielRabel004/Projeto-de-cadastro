import mongoose from "mongoose";

const participanteSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true
  },
   peso: String,
  altura: String,
  genero: String,
  kmPercorrido: String,
  kmCadastrado: String,
  criadoEm: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Participante", participanteSchema);