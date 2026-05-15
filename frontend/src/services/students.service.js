import { api } from '@/lib/api';

export const studentsService = {
  // Obtener lista
  getStudents: async () => {
    const response = await api.get('/students/');
    return response.data.results || response.data;
  },

  createStudent: async (data) => {
    const response = await api.post('/students/', data);
    return response.data;
  },

  // ACTUALIZAR (Corregido: era /courses/ y ahora es /students/)
  updateStudent: async (id, data) => {
    const response = await api.put(`/students/${id}/`, data); 
    return response.data;
  },
  
  // ACTUALIZACIÓN PARCIAL (Corregido)
  partialUpdateStudent: async (id, data) => {
    const response = await api.patch(`/students/${id}/`, data); 
    return response.data;
  },
  
  // ELIMINAR (Corregido: apuntaba a /courses/)
  deleteStudent: async (id) => {
    const response = await api.delete(`/students/${id}/`);
    return response.data;
  },
};