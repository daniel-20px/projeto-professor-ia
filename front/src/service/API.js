import axios from "axios";

const VITE_API_SERVER = import.meta.env.VITE_API;

export const api = async (pergunta) => {
  try {
    const response = await axios.post(`${VITE_API_SERVER}/api/professor/perguntar`, { pergunta });
    
    return response.data.response; 

  } catch (err) {
    console.error("Erro ao conectar com o server", err);
    throw err; 
  }
};
