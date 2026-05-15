"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { studentsService } from "@/services/students.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, CheckCircle2, Edit3, Trash2, UserPlus } from "lucide-react";

// Esquema extendido para incluir DNI si tu backend lo requiere
const studentSchema = z.object({
  first_name: z.string().min(1, "El nombre es requerido"),
  last_name: z.string().min(1, "El apellido es requerido"),
  email: z.string().email("Correo electrónico inválido"),
  phone: z.string().min(1, "El teléfono es requerido"),
});

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null); // Estado para saber si editamos

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentSchema),
  });

  const loadStudents = async () => {
    try {
      setIsLoading(true);
      const data = await studentsService.getStudents();
      setStudents(data);
    } catch (err) {
      setError("Error al cargar los estudiantes.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // Función para cargar datos en el formulario
  const handleEdit = (student) => {
    setEditingId(student.id);
    reset({
      first_name: student.first_name,
      last_name: student.last_name,
      email: student.email,
      phone: student.phone,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Función para eliminar
  const handleDelete = async (id, name) => {
    if (confirm(`¿Estás seguro de eliminar a ${name}?`)) {
      try {
        await studentsService.deleteStudent(id);
        setSuccess("Estudiante eliminado");
        loadStudents();
        setTimeout(() => setSuccess(""), 3000);
      } catch (err) {
        setError("No se pudo eliminar.");
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      setError("");
      setSuccess("");
      if (editingId) {
        await studentsService.updateStudent(editingId, data);
        setSuccess("Estudiante actualizado correctamente");
      } else {
        await studentsService.createStudent(data);
        setSuccess("Estudiante creado exitosamente");
      }
      setEditingId(null);
      reset();
      loadStudents();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al procesar la solicitud.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Estudiantes</h1>
        <p className="text-gray-500 mt-2">Gestiona el registro de estudiantes.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* FORMULARIO */}
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                {editingId ? "Editar Estudiante" : "Registrar nuevo"}
              </CardTitle>
              <CardDescription>
                {editingId ? "Actualiza la información del alumno." : "Añade un nuevo estudiante al sistema."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Nombre</Label>
                  <Input id="first_name" {...register("first_name")} />
                  {errors.first_name && <p className="text-sm text-red-500">{errors.first_name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Apellido</Label>
                  <Input id="last_name" {...register("last_name")} />
                  {errors.last_name && <p className="text-sm text-red-500">{errors.last_name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input id="email" type="email" {...register("email")} />
                  {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input id="phone" {...register("phone")} />
                  {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
                </div>
                
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1" disabled={isSubmitting}>
                    {isSubmitting ? "Guardando..." : editingId ? "Actualizar" : "Guardar"}
                  </Button>
                  {editingId && (
                    <Button variant="outline" onClick={() => { setEditingId(null); reset(); }}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </form>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mt-4 border-green-500 text-green-700 bg-green-50">
                  <CheckCircle2 className="h-4 w-4" color="green" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* TABLA CON FIX PARA TEXTO LARGO */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Listado de Estudiantes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-center text-gray-500 py-4">Cargando...</p>
              ) : (
                <div className="rounded-md border">
                  <Table className="table-fixed w-full">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[30%]">Nombre</TableHead>
                        <TableHead className="w-[40%]">Email</TableHead>
                        <TableHead className="w-[30%] text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium truncate">
                            {student.first_name} {student.last_name}
                          </TableCell>
                          <TableCell className="truncate text-gray-500" title={student.email}>
                            {student.email}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEdit(student)}>
                                <Edit3 className="h-4 w-4" />
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => handleDelete(student.id, student.first_name)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}