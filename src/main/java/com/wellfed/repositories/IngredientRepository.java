package com.wellfed.repositories;

import com.wellfed.entities.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IngredientRepository extends JpaRepository<Ingredient, Long> {

    List<Ingredient> findByNomContainingIgnoreCase(String nom);

    // Détection des ingrédients ayant atteint ou franchi leur seuil critique de réapprovisionnement
    @Query("SELECT i FROM Ingredient i WHERE i.quantiteStock <= i.seuilAlerte")
    List<Ingredient> findIngredientsStockBas();

    // Résolution des ingrédients composant la fiche technique d'un plat donné
    @Query("SELECT i FROM Ingredient i JOIN i.plats p WHERE p.id = :platId")
    List<Ingredient> findByPlatId(Long platId);
}