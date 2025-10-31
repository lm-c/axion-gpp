"use client";

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Settings, Plus, Search } from "lucide-react";

export default function CadastroMaquinasPage() {
  return (
    <ProtectedRoute>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cadastro de Máquinas</h1>
            <p className="text-muted-foreground">
              Gerencie as máquinas e equipamentos da produção
            </p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Máquina
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações da Máquina</CardTitle>
            <CardDescription>
              Preencha os dados abaixo para cadastrar uma nova máquina
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="codigo">Código da Máquina</Label>
                <Input id="codigo" placeholder="Ex: MAQ-001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Máquina</Label>
                <Input id="nome" placeholder="Digite o nome da máquina" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo de Máquina</Label>
                <Select>
                  <SelectTrigger id="tipo">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="extrusora">Extrusora</SelectItem>
                    <SelectItem value="injetora">Injetora</SelectItem>
                    <SelectItem value="sopradora">Sopradora</SelectItem>
                    <SelectItem value="termoformadora">Termoformadora</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativa">Ativa</SelectItem>
                    <SelectItem value="manutencao">Em Manutenção</SelectItem>
                    <SelectItem value="parada">Parada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea 
                id="descricao" 
                placeholder="Descreva as características da máquina"
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline">Cancelar</Button>
              <Button>Salvar Máquina</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Máquinas Cadastradas</CardTitle>
            <CardDescription>
              Lista de máquinas cadastradas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar máquinas..."
                className="max-w-sm"
              />
            </div>
            <div className="rounded-md border">
              <div className="p-8 text-center text-muted-foreground">
                <Settings className="mx-auto h-12 w-12 mb-4" />
                <p>Nenhuma máquina encontrada</p>
                <p className="text-sm">Comece cadastrando uma nova máquina</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}