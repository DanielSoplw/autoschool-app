"use client";
import { useEffect, useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { coursesService } from "@/services/courses.service";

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
import { AlertCircle, CheckCircle2, BookOpen } from "lucide-react";

const courseSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  duration_hours: z.coerce.number().min(1, "Mínimo una hora"),
  price: z.coerce.number().min(0, "El precio no puede ser negativo"),
  level: z.string().min(1, "El nivel es requerido"),
  is_active: z.boolean().default(true)
});

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null); 

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: { is_active: true }
  });

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const data = await coursesService.getCourses();
      setCourses(data);
    } catch (err) {
      setError("Error al cargar los cursos. Verifica la conexión.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);


  const handleEdit = (course) => {
    console.log("ID del curso a editar:", course.id); // <--- DEBE SER UN NÚMERO
    setEditingId(course.id);
    reset(course);
  };

  const handleDelete = async (id, courseName) => { 
    const confirmed = window.confirm(`¿Estás seguro de que deseas eliminar el curso "${courseName}"?`);

    if (confirmed) {
        try {
        await coursesService.deleteCourse(id);
        setSuccess("Curso eliminado correctamente");
        loadCourses(); 
        } catch (err) {
        setError("No se pudo eliminar el curso");
        }
    }
 };
    
  const handleToggleStatus = async (course) => {
    try {
        // PATCH: Solo enviamos el campo que queremos cambiar
        await coursesService.partialUpdateCourse(course.id, { 
        is_active: !course.is_active 
        });
        loadCourses(); // Refrescar la tabla
    } catch (err) {
        console.error("Error en el PATCH", err);
    }
  };

  const onSubmit = async (data) => {
  try {
    setError(""); // Limpiamos errores previos
    if (editingId) {
      await coursesService.updateCourse(editingId, data);
      setSuccess("Curso actualizado (PUT) con éxito");
    } else {
      await coursesService.createCourse(data);
      setSuccess("Curso creado con éxito");
    }
    setEditingId(null);
    reset({ name: "", description: "", duration_hours: 0, price: 0, level: "", is_active: true });
    loadCourses();
  } catch (err) {
    // Esto te dirá exactamente qué campo rechaza Django (ej: nivel inválido)
    const serverError = err.response?.data ? JSON.stringify(err.response.data) : "Error de conexión";
    setError("Error al procesar el curso: " + serverError);
  } 
};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cursos</h1>
        <p className="text-gray-500 mt-2">Gestiona la oferta académica de la AutoSchool.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Nuevo Curso</CardTitle>
              <CardDescription>Crea un nuevo programa de conducción.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Curso</Label>
                  <Input id="name" {...register("name")} placeholder="Ej: Licencia Clase B" />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Input id="description" {...register("description")} />
                  {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration_hours">Horas</Label>
                    <Input id="duration_hours" type="number" {...register("duration_hours")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Precio</Label>
                    <Input id="price" type="number" {...register("price")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="level">Nivel</Label>
                  <select 
                    id="level" 
                    {...register("level")} 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Selecciona nivel</option>
                    <option value="basic">Básico</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzado</option>
                  </select>
                  {errors.level && <p className="text-xs text-red-500">{errors.level.message}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Guardando..." : "Guardar Curso"}
                </Button>
              </form>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert className="mt-4 border-green-500 text-green-700">
                  <CheckCircle2 className="h-4 w-4" color="green" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Listado de Cursos</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-center py-4">Cargando...</p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Duración</TableHead>
                            <TableHead>Precio</TableHead>
                            <TableHead>Nivel</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Acciones</TableHead>
                        </TableRow>
                        </TableHeader>
                    <TableBody>
                        {courses.map((course) => (
                        <TableRow key={course.id}>
                            <TableCell className="font-medium">{course.name}</TableCell>
                            <TableCell>{course.duration_hours}h</TableCell>
                            <TableCell>${course.price}</TableCell>
                            <TableCell>{course.level}</TableCell>
                            
                            <TableCell>
                            <button 
                                onClick={() => handleToggleStatus(course)} 
                                title="Cambiar estado (PATCH)"
                                className="hover:opacity-70 transition-opacity"
                            >
                                {course.is_active ? "✅ Activo" : "❌ Inactivo"}
                            </button>
                            </TableCell>

                            <TableCell className="flex gap-2">
                            <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleEdit(course)} // Esta función cargará el formulario
                            >
                                Editar
                            </Button>
                            
                            <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDelete(course.id, course.name)}
                            >
                                Eliminar
                            </Button>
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