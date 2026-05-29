import Participante from "../models/Participante.js";
import ExcelJS from "exceljs";

// CRIAR Participante
export const criarParticipante = async (req, res) => {
  try {
    const {
      nome,
      peso,
      altura,
      genero,
      kmPercorrido,
      kmCadastrado
    } = req.body;

    const participante = new Participante({
      nome,
      peso,
      altura,
      genero,
      kmPercorrido,
      kmCadastrado
    });

    await participante.save();

    res.status(201).json(participante);

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao criar participante" });
  }
};

// LISTAR Participantes
export const listarParticipantes = async (req, res) => {
  try {
    const lista = await Participante.find();
    res.json(lista);

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao listar participantes" });
  }
};

// EXCEL
export const exportarExcel = async (req, res) => {
  try {
    const participantes = await Participante.find();

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Participantes");

    worksheet.columns = [
      { header: "Nome", key: "nome" },
      { header: "Peso", key: "peso" },
      { header: "Altura", key: "altura" },
      { header: "Gênero", key: "genero" },
      { header: "KmPercorrido", key: "kmPercorrido" },
      { header: "KmCadastrado", key: "kmCadastrado" }
    ];

    participantes.forEach(p => {
      worksheet.addRow({
        nome: p.nome,
        peso: p.peso,
        altura: p.altura,
        genero: p.genero,
        kmPercorrido: p.kmPercorrido,
        kmCadastrado: p.kmCadastrado
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=participantes.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao gerar Excel" });
  }
};