"use client";

import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Clock, Plus, Search } from "lucide-react";

export default function CadastroOperacoesPage() {
  return (
    <ProtectedRoute>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cadastro de Operações</h1>
            <p className="text-muted-foreground">
              Gerencie as operações de produção e processos
            </p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Operação
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações da Operação</CardTitle>
            <CardDescription>
              Preencha os dados abaixo para cadastrar uma nova operação
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="codigo">Código da Operação</Label>
                <Input id="codigo" placeholder="Ex: OP-001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Operação</Label>
                <Input id="nome" placeholder="Digite o nome da operação" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo de Operação</Label>
                <Select>
                  <SelectTrigger id="tipo">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="preparacao">Preparação</SelectItem>
                    <SelectItem value="producao">Produção</SelectItem>
                    <SelectItem value="acabamento">Acabamento</SelectItem>
                    <SelectItem value="empacotamento">Empacotamento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tempo">Tempo Estimado (minutos)</Label>
                <Input id="tempo" type="number" placeholder="Ex: 30" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição Detalhada</Label>
              <Textarea 
                id="descricao" 
                placeholder="Descreva os passos e requisitos da operação"
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea 
                id="observacoes" 
                placeholder="Observações adicionais sobre a operação"
                rows={2}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline">Cancelar</Button>
              <Button>Salvar Operação</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Operações Cadastradas</CardTitle>
            <CardDescription>
              Lista de operações cadastradas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar operações..."
                className="max-w-sm"
              />
            </div>
            <div className="rounded-md border">
              <div className="p-8 text-center text-muted-foreground">
                <Clock className="mx-auto h-12 w-12 mb-4" />
                <p>Nenhuma operação encontrada</p>
                <p className="text-sm">Comece cadastrando uma nova operação</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}