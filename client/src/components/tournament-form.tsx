import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertTournamentSchema, type InsertTournament, type Tournament } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play } from "lucide-react";

interface TournamentFormProps {
  onSuccess: (tournament: Tournament) => void;
}

export default function TournamentForm({ onSuccess }: TournamentFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertTournament>({
    resolver: zodResolver(insertTournamentSchema),
    defaultValues: {
      name: "",
      buyIn: 25,
      location: "",
      date: new Date().toISOString().split('T')[0],
      startingChips: 10000,
      currentChips: 10000,
      currentBlindLevel: 1,
      status: "active",
      result: 0,
    },
  });

  const createTournamentMutation = useMutation({
    mutationFn: async (data: InsertTournament) => {
      const response = await apiRequest("POST", "/api/tournaments", data);
      return response.json();
    },
    onSuccess: (tournament: Tournament) => {
      toast({
        title: "Tournament created!",
        description: `${tournament.name} has been created successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      onSuccess(tournament);
    },
    onError: () => {
      toast({
        title: "Error creating tournament",
        description: "Failed to create tournament. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertTournament) => {
    createTournamentMutation.mutate(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <Label htmlFor="name">Tournament Name</Label>
          <Input
            id="name"
            placeholder="Friday Night Tournament"
            {...form.register("name")}
          />
          {form.formState.errors.name && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="buyIn">Buy-in Amount</Label>
          <div className="relative">
            <span className="absolute left-4 top-3 text-gray-500">$</span>
            <Input
              id="buyIn"
              type="number"
              placeholder="25"
              className="pl-8"
              {...form.register("buyIn", { valueAsNumber: true })}
            />
          </div>
          {form.formState.errors.buyIn && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.buyIn.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            placeholder="Poker Room"
            {...form.register("location")}
          />
          {form.formState.errors.location && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.location.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            {...form.register("date")}
          />
          {form.formState.errors.date && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.date.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="startingChips">Starting Chips</Label>
          <Input
            id="startingChips"
            type="number"
            placeholder="10000"
            {...form.register("startingChips", { valueAsNumber: true })}
          />
          {form.formState.errors.startingChips && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.startingChips.message}</p>
          )}
        </div>
        
        <div className="flex items-end">
          <Button 
            type="submit" 
            disabled={createTournamentMutation.isPending}
            className="w-full poker-gold hover:bg-yellow-500 text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            {createTournamentMutation.isPending ? "Creating..." : "Start Tournament"}
          </Button>
        </div>
      </div>
    </form>
  );
}
