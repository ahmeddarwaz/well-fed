package com.wellfed.config;

import com.wellfed.entities.Categorie;
import com.wellfed.entities.Commande;
import com.wellfed.entities.Ingredient;
import com.wellfed.entities.LigneCommande;
import com.wellfed.entities.Livraison;
import com.wellfed.entities.Livreur;
import com.wellfed.entities.Plat;
import com.wellfed.entities.Reservation;
import com.wellfed.entities.StatutCommande;
import com.wellfed.entities.StatutLivraison;
import com.wellfed.entities.StatutReservation;
import com.wellfed.entities.TableRestaurant;
import com.wellfed.entities.TypeCommande;
import com.wellfed.repositories.CategorieRepository;
import com.wellfed.repositories.CommandeRepository;
import com.wellfed.repositories.IngredientRepository;
import com.wellfed.repositories.LivraisonRepository;
import com.wellfed.repositories.LivreurRepository;
import com.wellfed.repositories.PlatRepository;
import com.wellfed.repositories.ReservationRepository;
import com.wellfed.repositories.TableRestaurantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Initialise la base de données avec un jeu de données réaliste pour le restaurant
 * Well Fed (Tunis) : carte complète en DT, plan de salle, flotte de livreurs,
 * stocks avec seuils critiques et historique de ventes étalé sur 30 jours.
 */
@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final int EXPECTED_MIN_CATEGORIES = 7;
    private static final int EXPECTED_MIN_PLATS = 32;
    private static final int EXPECTED_MIN_COMMANDES = 30;

    private final CategorieRepository categorieRepository;
    private final PlatRepository platRepository;
    private final CommandeRepository commandeRepository;
    private final TableRestaurantRepository tableRestaurantRepository;
    private final ReservationRepository reservationRepository;
    private final LivreurRepository livreurRepository;
    private final LivraisonRepository livraisonRepository;
    private final IngredientRepository ingredientRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (isFullCatalogAlreadySeeded()) {
            log.info("Catalogue Well Fed déjà initialisé ({} catégories, {} plats, {} commandes).",
                    categorieRepository.count(), platRepository.count(), commandeRepository.count());
            return;
        }

        // Purge ordonnée respectant les contraintes de clés étrangères avant réinitialisation complète
        purgeExistingData();

        LocalDateTime now = LocalDateTime.now().withSecond(0).withNano(0);
        CatalogRefs catalog = seedCategoriesAndPlats();
        List<TableRestaurant> tables = seedTables();
        seedReservations(now, tables);
        List<Livreur> livreurs = seedLivreurs();
        seedCommandesAndLivraisons(now, catalog, livreurs);
        seedIngredients(catalog);

        log.info("Initialisation Well Fed terminée : {} catégories, {} plats, {} ingrédients, {} tables, {} livreurs, {} commandes.",
                categorieRepository.count(),
                platRepository.count(),
                ingredientRepository.count(),
                tableRestaurantRepository.count(),
                livreurRepository.count(),
                commandeRepository.count());
    }

    private boolean isFullCatalogAlreadySeeded() {
        return categorieRepository.count() >= EXPECTED_MIN_CATEGORIES
                && platRepository.count() >= EXPECTED_MIN_PLATS
                && commandeRepository.count() >= EXPECTED_MIN_COMMANDES;
    }

    private void purgeExistingData() {
        livraisonRepository.deleteAll();
        livreurRepository.deleteAll();
        reservationRepository.deleteAll();
        tableRestaurantRepository.deleteAll();
        commandeRepository.deleteAll();
        ingredientRepository.deleteAll();
        platRepository.deleteAll();
        categorieRepository.deleteAll();

        livraisonRepository.flush();
        commandeRepository.flush();
        ingredientRepository.flush();
        platRepository.flush();
        categorieRepository.flush();
    }

    private CatalogRefs seedCategoriesAndPlats() {
        Categorie traditionnels = categorieRepository.save(Categorie.builder()
                .nom("Plats Traditionnels & Spécialités")
                .description("Spécialités tunisiennes mijotées selon les recettes de la maison")
                .build());
        Categorie entrees = categorieRepository.save(Categorie.builder()
                .nom("Entrées & Briks")
                .description("Salades fraîches, briks croustillantes et entrées chaudes")
                .build());
        Categorie grillades = categorieRepository.save(Categorie.builder()
                .nom("Grillades & Viandes")
                .description("Viandes sélectionnées grillées au feu de bois et accompagnements")
                .build());
        Categorie pizzasPates = categorieRepository.save(Categorie.builder()
                .nom("Pizzas Artisanales & Pâtes")
                .description("Pâte maturée au levain, cuisson au four et pâtes fraîches")
                .build());
        Categorie streetFood = categorieRepository.save(Categorie.builder()
                .nom("Sandwiches & Street Food")
                .description("Makloub, chapati, mlawi et fricassés préparés à la minute")
                .build());
        Categorie desserts = categorieRepository.save(Categorie.builder()
                .nom("Desserts & Douceurs")
                .description("Pâtisseries maison et desserts traditionnels tunisiens")
                .build());
        Categorie boissons = categorieRepository.save(Categorie.builder()
                .nom("Boissons & Cafés")
                .description("Thés traditionnels, jus pressés et cafés Illy")
                .build());

        // Plats Traditionnels & Spécialités
        Plat couscousAgneau = savePlat("Couscous à l'Agneau", "Semoule fine roulée à la main, épaule d'agneau fondante, légumes et pois chiches", 26.500, traditionnels);
        Plat couscousMerou = savePlat("Couscous au Mérou", "Mérou frais de Méditerranée, sauce parfumée au cumin et piment frit", 28.000, traditionnels);
        Plat ojjaMerguez = savePlat("Ojja Merguez Royale", "Sauce tomate épicée à la harissa maison, merguez de boeuf grillées et oeufs pochés", 16.500, traditionnels);
        Plat ojjaCrevettes = savePlat("Ojja aux Crevettes Fraîches", "Crevettes décortiquées mijotées aux poivrons doux, ail et harissa", 21.000, traditionnels);
        Plat kaftejiEscalope = savePlat("Kafteji Escalope & Frites", "Légumes frits finement hachés, oeuf, harissa et escalope grillée", 13.500, traditionnels);
        Plat kamounia = savePlat("Kamounia Viande", "Ragoût de veau tendre à la sauce au cumin, servi avec pain tabouna", 18.000, traditionnels);
        Plat patesFelFell = savePlat("Pâtes Fel Fell à l'Agneau", "Pâtes traditionnelles en sauce rouge relevée à l'agneau fondant", 23.500, traditionnels);
        Plat patesFruitsMer = savePlat("Pâtes aux Fruits de Mer", "Linguine aux crevettes, calamars, moules et sauce bisque maison", 25.000, traditionnels);
        Plat rizDjerbien = savePlat("Riz Djerbien", "Riz cuit à la vapeur aux herbes fraîches, légumes et morceaux d'agneau", 15.000, traditionnels);

        // Entrées & Briks
        Plat saladeTunisienne = savePlat("Salade Tunisienne", "Tomates, concombres, oignons, pommes, huile d'olive et menthe séchée", 7.500, entrees);
        Plat saladeMechouia = savePlat("Salade Méchouia au Thon", "Poivrons et tomates grillés au feu de bois, thon entier, câpres et olives", 8.000, entrees);
        Plat brikThon = savePlat("Brik Thon & Oeuf", "Feuille de malsouka dorée, thon, persil, câpres et oeuf coulant", 5.000, entrees);
        Plat brikCrevettes = savePlat("Brik Crevettes & Fromage", "Malsouka croustillante garnie de crevettes sautées et fromage fondant", 7.500, entrees);
        Plat doigtsFatma = savePlat("Doigts de Fatma 4 pcs", "Cigares croustillants au poulet épicé, pommes de terre et persil", 9.000, entrees);
        Plat chorba = savePlat("Chorba Langues d'Oiseau", "Soupe traditionnelle parfumée au céleri, tomates et viande d'agneau", 6.500, entrees);

        // Grillades & Viandes
        Plat mixGrill = savePlat("Mix Grill Royal", "Côtelettes d'agneau, brochettes poulet, merguez et légumes grillés", 32.000, grillades);
        Plat cotelettesAgneau = savePlat("Côtelettes d'Agneau", "Carré de côtelettes grillées au romarin, frites maison et salade méchouia", 28.000, grillades);
        Plat escalopePanee = savePlat("Escalope Panée Frites", "Escalope de poulet dorée à la chapelure, servie avec frites et sauce tartare", 14.500, grillades);
        Plat brochettesPoulet = savePlat("Brochettes Poulet Mariné", "Dés de poulet marinés au citron et curcuma, riz safrané", 16.000, grillades);

        // Pizzas Artisanales & Pâtes
        Plat pizzaFruitsMer = savePlat("Pizza Fruits de Mer", "Sauce tomate maison, mozzarella, crevettes, calamars et persillade", 19.500, pizzasPates);
        Plat pizza4Fromages = savePlat("Pizza 4 Fromages", "Mozzarella di bufala, gorgonzola, emmental et parmesan affiné", 17.000, pizzasPates);
        Plat pizzaNeptune = savePlat("Pizza Neptune Thon", "Sauce tomate, mozzarella, thon entier, oignons rouges et olives noires", 15.500, pizzasPates);
        Plat pizzaFermiere = savePlat("Pizza Fermière", "Crème fraîche, poulet rôti, champignons frais et mozzarella", 16.500, pizzasPates);
        Plat calzone = savePlat("Calzone Viande Hachée", "Chausson garni de viande hachée épicée, mozzarella et oeuf", 16.000, pizzasPates);
        Plat spaghettiBolo = savePlat("Spaghetti Bolognaise", "Sauce bolognaise mijotée 3 heures au basilic et copeaux de parmesan", 15.000, pizzasPates);

        // Sandwiches & Street Food
        Plat makloub = savePlat("Makloub Poulet Piquant", "Pain cuit au four garni d'escalope marinée, harissa, mozzarella et frites", 9.500, streetFood);
        Plat chapatiMahdia = savePlat("Chapati Mahdia Thon Fromage", "Galette chaude garnie de thon, omelette, fromage fondant et harissa", 8.000, streetFood);
        Plat mlawiEscalope = savePlat("Mlawi Escalope", "Crêpe feuilletée tunisienne, escalope grillée, fromage et salade méchouia", 8.500, streetFood);
        Plat trioFricasses = savePlat("Trio Fricassés Tunisiens", "Petits pains frits garnis de thon, pommes de terre, oeuf dur, harissa et olives", 6.000, streetFood);

        // Desserts & Douceurs
        Plat tiramisu = savePlat("Tiramisu Maison Illy", "Biscuits imbibés d'expresso Illy et crème mascarpone légère", 8.500, desserts);
        Plat cheesecake = savePlat("Cheesecake Spéculoos", "Base biscuitée au spéculoos et appareil crémeux au fromage frais", 9.000, desserts);
        Plat assidaZgougou = savePlat("Assida Zgougou Verrine", "Crème de graines de pin d'Alep, crème pâtissière et fruits secs torréfiés", 10.000, desserts);
        Plat fondantChocolat = savePlat("Fondant au Chocolat", "Gâteau chaud au chocolat noir 70%, coeur coulant", 8.000, desserts);

        // Boissons & Cafés
        Plat thePignons = savePlat("Thé à la Menthe Pignons", "Thé vert infusé à la menthe fraîche et généreuse couche de pignons de pin", 5.000, boissons);
        Plat theAmandes = savePlat("Thé Vert Amandes", "Thé vert tunisien servi chaud avec amandes grillées", 4.500, boissons);
        Plat citronnade = savePlat("Citronnade Fraîche Amandes", "Citrons pressés maison servis bien frais avec éclats d'amandes", 5.500, boissons);
        Plat expressoIlly = savePlat("Expresso Illy", "Expresso 100% arabica torréfaction italienne", 3.500, boissons);
        Plat eauSafia = savePlat("Eau Safia 1L", "Eau minérale naturelle de source 1L", 2.500, boissons);
        Plat bogaCidre = savePlat("Canette Boga Cidre", "Boisson gazeuse tunisienne rafraîchissante 33cl", 3.000, boissons);

        return new CatalogRefs(
                couscousAgneau, couscousMerou, ojjaMerguez, ojjaCrevettes, kaftejiEscalope,
                kamounia, patesFelFell, patesFruitsMer, rizDjerbien,
                saladeTunisienne, saladeMechouia, brikThon, brikCrevettes, doigtsFatma, chorba,
                mixGrill, cotelettesAgneau, escalopePanee, brochettesPoulet,
                pizzaFruitsMer, pizza4Fromages, pizzaNeptune, pizzaFermiere, calzone, spaghettiBolo,
                makloub, chapatiMahdia, mlawiEscalope, trioFricasses,
                tiramisu, cheesecake, assidaZgougou, fondantChocolat,
                thePignons, theAmandes, citronnade, expressoIlly, eauSafia, bogaCidre
        );
    }

    private Plat savePlat(String nom, String description, double prix, Categorie categorie) {
        return platRepository.save(Plat.builder()
                .nom(nom)
                .description(description)
                .prix(prix)
                .disponible(true)
                .categorie(categorie)
                .build());
    }

    private List<TableRestaurant> seedTables() {
        return tableRestaurantRepository.saveAll(List.of(
                // Salle Intérieure (6 tables)
                TableRestaurant.builder().numero(1).capacite(2).emplacement("Salle Intérieure").disponible(true).build(),
                TableRestaurant.builder().numero(2).capacite(2).emplacement("Salle Intérieure").disponible(true).build(),
                TableRestaurant.builder().numero(3).capacite(4).emplacement("Salle Intérieure").disponible(false).build(),
                TableRestaurant.builder().numero(4).capacite(4).emplacement("Salle Intérieure").disponible(true).build(),
                TableRestaurant.builder().numero(5).capacite(6).emplacement("Salle Intérieure").disponible(true).build(),
                TableRestaurant.builder().numero(6).capacite(6).emplacement("Salle Intérieure").disponible(false).build(),
                // Terrasse Extérieure (5 tables)
                TableRestaurant.builder().numero(7).capacite(2).emplacement("Terrasse Extérieure").disponible(true).build(),
                TableRestaurant.builder().numero(8).capacite(4).emplacement("Terrasse Extérieure").disponible(true).build(),
                TableRestaurant.builder().numero(9).capacite(4).emplacement("Terrasse Extérieure").disponible(true).build(),
                TableRestaurant.builder().numero(10).capacite(6).emplacement("Terrasse Extérieure").disponible(true).build(),
                TableRestaurant.builder().numero(11).capacite(8).emplacement("Terrasse Extérieure").disponible(true).build(),
                // Salon VIP (3 salons)
                TableRestaurant.builder().numero(12).capacite(8).emplacement("Salon VIP 1").disponible(false).build(),
                TableRestaurant.builder().numero(13).capacite(10).emplacement("Salon VIP 2").disponible(true).build(),
                TableRestaurant.builder().numero(14).capacite(12).emplacement("Salon VIP 3").disponible(true).build()
        ));
    }

    private void seedReservations(LocalDateTime now, List<TableRestaurant> tables) {
        TableRestaurant t3 = findTableByNumero(tables, 3, tables.get(0));
        TableRestaurant t5 = findTableByNumero(tables, 5, tables.get(0));
        TableRestaurant t8 = findTableByNumero(tables, 8, tables.get(0));
        TableRestaurant t10 = findTableByNumero(tables, 10, tables.get(0));
        TableRestaurant t12 = findTableByNumero(tables, 12, tables.get(0));
        TableRestaurant t13 = findTableByNumero(tables, 13, tables.get(0));

        reservationRepository.saveAll(List.of(
                // 3 réservations passées honorées (statut CONFIRMEE dans le domaine)
                Reservation.builder()
                        .nomClient("Sonia Ben Amor")
                        .telephone("+216 22 415 890")
                        .nbPersonnes(4)
                        .dateHeure(now.minusDays(5).withHour(20).withMinute(15))
                        .statut(StatutReservation.CONFIRMEE)
                        .tableRestaurant(t3)
                        .build(),
                Reservation.builder()
                        .nomClient("Rami Boukhris")
                        .telephone("+216 55 901 234")
                        .nbPersonnes(6)
                        .dateHeure(now.minusDays(5).withHour(13).withMinute(0))
                        .statut(StatutReservation.CONFIRMEE)
                        .tableRestaurant(t5)
                        .build(),
                Reservation.builder()
                        .nomClient("Nadia Jaziri")
                        .telephone("+216 98 312 778")
                        .nbPersonnes(8)
                        .dateHeure(now.minusDays(2).withHour(20).withMinute(30))
                        .statut(StatutReservation.CONFIRMEE)
                        .tableRestaurant(t12)
                        .build(),
                // 1 réservation passée dépassée de 45 min annulée (illustre le scheduler d'expiration)
                Reservation.builder()
                        .nomClient("Firas Maalej")
                        .telephone("+216 24 611 045")
                        .nbPersonnes(4)
                        .dateHeure(now.minusMinutes(45))
                        .statut(StatutReservation.ANNULEE)
                        .tableRestaurant(t8)
                        .build(),
                // 2 réservations pour ce soir à 20h30
                Reservation.builder()
                        .nomClient("Amel Chaabane")
                        .telephone("+216 22 910 345")
                        .nbPersonnes(4)
                        .dateHeure(now.withHour(20).withMinute(30))
                        .statut(StatutReservation.CONFIRMEE)
                        .tableRestaurant(t3)
                        .build(),
                Reservation.builder()
                        .nomClient("Hichem Zouari")
                        .telephone("+216 54 620 118")
                        .nbPersonnes(7)
                        .dateHeure(now.withHour(20).withMinute(30))
                        .statut(StatutReservation.EN_ATTENTE)
                        .tableRestaurant(t12)
                        .build(),
                // 2 réservations futures pour ce week-end
                Reservation.builder()
                        .nomClient("Lina Khelil")
                        .telephone("+216 97 334 892")
                        .nbPersonnes(6)
                        .dateHeure(now.plusDays(2).withHour(20).withMinute(0))
                        .statut(StatutReservation.CONFIRMEE)
                        .tableRestaurant(t10)
                        .build(),
                Reservation.builder()
                        .nomClient("Tarek Miled")
                        .telephone("+216 50 789 441")
                        .nbPersonnes(9)
                        .dateHeure(now.plusDays(3).withHour(13).withMinute(30))
                        .statut(StatutReservation.EN_ATTENTE)
                        .tableRestaurant(t13)
                        .build()
        ));
    }

    private List<Livreur> seedLivreurs() {
        return livreurRepository.saveAll(List.of(
                Livreur.builder().nom("Mohamed Trabelsi").telephone("+216 22 101 202").disponible(true).build(),
                Livreur.builder().nom("Bilel Ben Salem").telephone("+216 55 304 405").disponible(true).build(),
                Livreur.builder().nom("Yassine Mansour").telephone("+216 98 506 607").disponible(false).build(),
                Livreur.builder().nom("Nidhal Khemiri").telephone("+216 24 708 809").disponible(true).build(),
                Livreur.builder().nom("Karim Gharbi").telephone("+216 50 910 112").disponible(true).build(),
                Livreur.builder().nom("Amine Ayari").telephone("+216 29 123 456").disponible(false).build()
        ));
    }

    private void seedCommandesAndLivraisons(LocalDateTime now, CatalogRefs c, List<Livreur> livreurs) {
        Livreur mohamed = livreurs.get(0);
        Livreur bilel = livreurs.get(1);
        Livreur yassine = livreurs.get(2);
        Livreur nidhal = livreurs.get(3);
        Livreur karim = livreurs.get(4);
        Livreur amine = livreurs.get(5);

        // 22 commandes LIVREE étalées sur les 29 derniers jours (CA cumulé > 1 700 DT)
        LocalDateTime d28 = serviceTime(now, 28, 13, 15);
        seedCommande("Sami Ben Youssef", "+216 22 310 118", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d28,
                List.of(new LigneItem(c.couscousAgneau, 2), new LigneItem(c.brikThon, 2), new LigneItem(c.thePignons, 2)));

        LocalDateTime d26 = serviceTime(now, 26, 20, 40);
        seedCommande("Ines Khelifi", "+216 98 640 215", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d26,
                List.of(new LigneItem(c.mixGrill, 2), new LigneItem(c.saladeMechouia, 2), new LigneItem(c.eauSafia, 2)));
        seedLivraison("14 Rue du Lac Constance, Les Berges du Lac 1, Tunis", d26.plusMinutes(35), StatutLivraison.LIVREE, mohamed);

        LocalDateTime d25 = serviceTime(now, 25, 12, 45);
        seedCommande("Walid Chaouachi", "+216 55 219 400", TypeCommande.A_EMPORTER, StatutCommande.LIVREE, d25,
                List.of(new LigneItem(c.ojjaMerguez, 2), new LigneItem(c.kaftejiEscalope, 2), new LigneItem(c.bogaCidre, 3)));

        LocalDateTime d23 = serviceTime(now, 23, 21, 10);
        seedCommande("Meriem Sfar", "+216 29 884 120", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d23,
                List.of(new LigneItem(c.couscousMerou, 2), new LigneItem(c.brikCrevettes, 2), new LigneItem(c.assidaZgougou, 2)));

        LocalDateTime d22 = serviceTime(now, 22, 13, 30);
        seedCommande("Aymen Dridi", "+216 24 771 509", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d22,
                List.of(new LigneItem(c.pizzaFruitsMer, 2), new LigneItem(c.pizza4Fromages, 1), new LigneItem(c.tiramisu, 2)));
        seedLivraison("28 Avenue Habib Bourguiba, La Marsa", d22.plusMinutes(40), StatutLivraison.LIVREE, bilel);

        LocalDateTime d20 = serviceTime(now, 20, 20, 20);
        seedCommande("Salma Belhaj", "+216 52 403 912", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d20,
                List.of(new LigneItem(c.cotelettesAgneau, 2), new LigneItem(c.saladeTunisienne, 2), new LigneItem(c.citronnade, 2)));

        LocalDateTime d19 = serviceTime(now, 19, 12, 25);
        seedCommande("Khaled Mansouri", "+216 98 112 640", TypeCommande.A_EMPORTER, StatutCommande.LIVREE, d19,
                List.of(new LigneItem(c.makloub, 3), new LigneItem(c.chapatiMahdia, 2), new LigneItem(c.bogaCidre, 4)));

        LocalDateTime d17 = serviceTime(now, 17, 21, 35);
        seedCommande("Yasmine Ben Salah", "+216 22 114 580", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d17,
                List.of(new LigneItem(c.patesFruitsMer, 2), new LigneItem(c.doigtsFatma, 2), new LigneItem(c.cheesecake, 2)));

        LocalDateTime d16 = serviceTime(now, 16, 13, 50);
        seedCommande("Omar Trimech", "+216 24 503 771", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d16,
                List.of(new LigneItem(c.ojjaCrevettes, 2), new LigneItem(c.kamounia, 1), new LigneItem(c.brikThon, 3)));
        seedLivraison("7 Rue Ibn Khaldoun, El Menzah 6, Ariana", d16.plusMinutes(30), StatutLivraison.LIVREE, nidhal);

        LocalDateTime d14 = serviceTime(now, 14, 20, 15);
        seedCommande("Dorra Kammoun", "+216 55 876 301", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d14,
                List.of(new LigneItem(c.mixGrill, 2), new LigneItem(c.chorba, 3), new LigneItem(c.thePignons, 3)));

        LocalDateTime d13 = serviceTime(now, 13, 12, 35);
        seedCommande("Zied Bouazizi", "+216 20 934 112", TypeCommande.A_EMPORTER, StatutCommande.LIVREE, d13,
                List.of(new LigneItem(c.rizDjerbien, 3), new LigneItem(c.escalopePanee, 2), new LigneItem(c.eauSafia, 2)));

        LocalDateTime d12 = serviceTime(now, 12, 21, 0);
        seedCommande("Hela Haddad", "+216 97 501 884", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d12,
                List.of(new LigneItem(c.patesFelFell, 2), new LigneItem(c.saladeMechouia, 2), new LigneItem(c.fondantChocolat, 2)));
        seedLivraison("19 Avenue Hédi Nouira, Ennasr 2, Ariana", d12.plusMinutes(38), StatutLivraison.LIVREE, karim);

        LocalDateTime d11 = serviceTime(now, 11, 13, 10);
        seedCommande("Mehdi Ayari", "+216 29 778 902", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d11,
                List.of(new LigneItem(c.couscousAgneau, 3), new LigneItem(c.brikThon, 3), new LigneItem(c.citronnade, 3)));

        LocalDateTime d10 = serviceTime(now, 10, 20, 45);
        seedCommande("Sarra Jaziri", "+216 52 190 834", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d10,
                List.of(new LigneItem(c.brochettesPoulet, 3), new LigneItem(c.calzone, 2), new LigneItem(c.tiramisu, 2)));

        LocalDateTime d8 = serviceTime(now, 8, 13, 40);
        seedCommande("Nabil Gharbi", "+216 22 654 221", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d8,
                List.of(new LigneItem(c.pizzaNeptune, 2), new LigneItem(c.pizzaFermiere, 2), new LigneItem(c.bogaCidre, 4)));
        seedLivraison("5 Rue Jugurtha, Mutuelleville, Tunis", d8.plusMinutes(28), StatutLivraison.LIVREE, mohamed);

        LocalDateTime d7 = serviceTime(now, 7, 21, 20);
        seedCommande("Faten Masmoudi", "+216 54 109 765", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d7,
                List.of(new LigneItem(c.couscousMerou, 2), new LigneItem(c.ojjaCrevettes, 1), new LigneItem(c.theAmandes, 3)));

        LocalDateTime d6 = serviceTime(now, 6, 12, 55);
        seedCommande("Oussama Slimani", "+216 26 443 890", TypeCommande.A_EMPORTER, StatutCommande.LIVREE, d6,
                List.of(new LigneItem(c.mlawiEscalope, 3), new LigneItem(c.trioFricasses, 3), new LigneItem(c.expressoIlly, 2)));

        LocalDateTime d5 = serviceTime(now, 5, 20, 30);
        seedCommande("Cyrine Ben Ali", "+216 98 220 451", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d5,
                List.of(new LigneItem(c.mixGrill, 1), new LigneItem(c.spaghettiBolo, 2), new LigneItem(c.assidaZgougou, 2)));
        seedLivraison("33 Avenue de la Liberté, Centre Ville, Tunis", d5.plusMinutes(42), StatutLivraison.LIVREE, bilel);

        LocalDateTime d4 = serviceTime(now, 4, 13, 25);
        seedCommande("Houssem Ferchichi", "+216 21 802 334", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d4,
                List.of(new LigneItem(c.cotelettesAgneau, 2), new LigneItem(c.kamounia, 1), new LigneItem(c.saladeTunisienne, 2)));

        LocalDateTime d3 = serviceTime(now, 3, 21, 45);
        seedCommande("Rim Bouzid", "+216 50 612 908", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d3,
                List.of(new LigneItem(c.patesFruitsMer, 2), new LigneItem(c.pizzaFruitsMer, 1), new LigneItem(c.cheesecake, 2)));

        LocalDateTime d2 = serviceTime(now, 2, 13, 5);
        seedCommande("Anis Toumi", "+216 23 945 117", TypeCommande.LIVRAISON, StatutCommande.LIVREE, d2,
                List.of(new LigneItem(c.ojjaMerguez, 2), new LigneItem(c.brikCrevettes, 2), new LigneItem(c.citronnade, 2)));
        seedLivraison("11 Rue de Carthage, Carthage Salammbô, Tunis", d2.plusMinutes(33), StatutLivraison.LIVREE, nidhal);

        LocalDateTime d1 = serviceTime(now, 1, 20, 50);
        seedCommande("Mariem Rekik", "+216 55 312 678", TypeCommande.SUR_PLACE, StatutCommande.LIVREE, d1,
                List.of(new LigneItem(c.couscousAgneau, 2), new LigneItem(c.doigtsFatma, 2), new LigneItem(c.thePignons, 2)));

        // 1 commande ANNULEE (J-9)
        seedCommande("Kais Mejri", "+216 24 330 918", TypeCommande.A_EMPORTER, StatutCommande.ANNULEE, serviceTime(now, 9, 19, 45),
                List.of(new LigneItem(c.pizza4Fromages, 1), new LigneItem(c.bogaCidre, 2)));

        // 2 commandes PRETE (hier soir & déjeuner d'hier)
        seedCommande("Wiem Cherni", "+216 27 518 204", TypeCommande.A_EMPORTER, StatutCommande.PRETE, serviceTime(now, 1, 13, 45),
                List.of(new LigneItem(c.makloub, 2), new LigneItem(c.chapatiMahdia, 2), new LigneItem(c.citronnade, 2)));

        LocalDateTime d1Late = serviceTime(now, 1, 21, 55);
        seedCommande("Sofiene Labidi", "+216 98 704 331", TypeCommande.LIVRAISON, StatutCommande.PRETE, d1Late,
                List.of(new LigneItem(c.pizzaFruitsMer, 1), new LigneItem(c.calzone, 1), new LigneItem(c.tiramisu, 2)));
        seedLivraison("42 Rue du Lac Biwa, Les Berges du Lac 2, Tunis", d1Late.plusMinutes(30), StatutLivraison.EN_COURS, yassine);

        // 3 commandes EN_PREPARATION (hier soir + 1 aujourd'hui)
        seedCommande("Balkis Hammami", "+216 52 889 140", TypeCommande.SUR_PLACE, StatutCommande.EN_PREPARATION, serviceTime(now, 1, 22, 10),
                List.of(new LigneItem(c.patesFelFell, 2), new LigneItem(c.saladeMechouia, 1), new LigneItem(c.eauSafia, 1)));

        LocalDateTime dToday1 = now.withHour(12).withMinute(40);
        seedCommande("Skander Mhiri", "+216 22 775 490", TypeCommande.LIVRAISON, StatutCommande.EN_PREPARATION, dToday1,
                List.of(new LigneItem(c.couscousAgneau, 2), new LigneItem(c.brikThon, 2), new LigneItem(c.fondantChocolat, 1)));
        seedLivraison("8 Rue du Parc, Gammarth Village, Tunis", dToday1.plusMinutes(25), StatutLivraison.EN_COURS, amine);

        seedCommande("Yosra Ben Khalifa", "+216 55 492 308", TypeCommande.SUR_PLACE, StatutCommande.EN_PREPARATION, serviceTime(now, 2, 20, 15),
                List.of(new LigneItem(c.brochettesPoulet, 2), new LigneItem(c.chorba, 2), new LigneItem(c.expressoIlly, 2)));

        // 2 commandes EN_ATTENTE (J-2 et 2e commande d'aujourd'hui)
        seedCommande("Marwen Kacem", "+216 29 310 662", TypeCommande.A_EMPORTER, StatutCommande.EN_ATTENTE, serviceTime(now, 2, 19, 50),
                List.of(new LigneItem(c.kaftejiEscalope, 2), new LigneItem(c.trioFricasses, 2), new LigneItem(c.bogaCidre, 2)));

        LocalDateTime dToday2 = now.withHour(19).withMinute(55);
        seedCommande("Emna Ben Romdhane", "+216 98 441 720", TypeCommande.LIVRAISON, StatutCommande.EN_ATTENTE, dToday2,
                List.of(new LigneItem(c.ojjaCrevettes, 2), new LigneItem(c.pizzaNeptune, 1), new LigneItem(c.thePignons, 2)));
        seedLivraison("61 Avenue Mohamed V, Montplaisir, Tunis", dToday2.plusMinutes(35), StatutLivraison.EN_ATTENTE, null);
    }

    private void seedIngredients(CatalogRefs c) {
        // 3 matières premières volontairement sous leur seuil critique pour le contrôle @Scheduled StockScheduler
        Ingredient merguez = Ingredient.builder().nom("Merguez de boeuf fraîche").unite("kg").quantiteStock(1.8).seuilAlerte(5.0).build();
        Ingredient crevettes = Ingredient.builder().nom("Crevettes royales").unite("kg").quantiteStock(0.9).seuilAlerte(4.0).build();
        Ingredient pignons = Ingredient.builder().nom("Pignons de pin").unite("kg").quantiteStock(0.2).seuilAlerte(1.0).build();

        // 22 matières premières en stock normal
        Ingredient semoule = Ingredient.builder().nom("Semoule").unite("kg").quantiteStock(50.0).seuilAlerte(10.0).build();
        Ingredient huileOlive = Ingredient.builder().nom("Huile d'olive").unite("L").quantiteStock(30.0).seuilAlerte(5.0).build();
        Ingredient farine = Ingredient.builder().nom("Farine").unite("kg").quantiteStock(40.0).seuilAlerte(10.0).build();
        Ingredient mozzarella = Ingredient.builder().nom("Mozzarella").unite("kg").quantiteStock(25.0).seuilAlerte(5.0).build();
        Ingredient harissa = Ingredient.builder().nom("Harissa").unite("kg").quantiteStock(15.0).seuilAlerte(3.0).build();
        Ingredient thon = Ingredient.builder().nom("Thon").unite("kg").quantiteStock(20.0).seuilAlerte(5.0).build();
        Ingredient oeufs = Ingredient.builder().nom("Oeufs").unite("pcs").quantiteStock(120.0).seuilAlerte(30.0).build();
        Ingredient agneau = Ingredient.builder().nom("Agneau").unite("kg").quantiteStock(18.0).seuilAlerte(5.0).build();
        Ingredient poulet = Ingredient.builder().nom("Poulet").unite("kg").quantiteStock(22.0).seuilAlerte(6.0).build();
        Ingredient tomateConcentree = Ingredient.builder().nom("Tomate concentrée").unite("kg").quantiteStock(15.0).seuilAlerte(4.0).build();
        Ingredient pommesDeTerre = Ingredient.builder().nom("Pommes de terre").unite("kg").quantiteStock(60.0).seuilAlerte(15.0).build();
        Ingredient piments = Ingredient.builder().nom("Piments").unite("kg").quantiteStock(12.0).seuilAlerte(3.0).build();
        Ingredient mascarpone = Ingredient.builder().nom("Mascarpone").unite("kg").quantiteStock(8.0).seuilAlerte(2.0).build();
        Ingredient cafeGrains = Ingredient.builder().nom("Café grains").unite("kg").quantiteStock(10.0).seuilAlerte(2.0).build();
        Ingredient feuillesBrik = Ingredient.builder().nom("Feuilles de brik").unite("paquets").quantiteStock(80.0).seuilAlerte(20.0).build();
        Ingredient lait = Ingredient.builder().nom("Lait").unite("L").quantiteStock(24.0).seuilAlerte(6.0).build();
        Ingredient beurre = Ingredient.builder().nom("Beurre").unite("kg").quantiteStock(6.0).seuilAlerte(2.0).build();
        Ingredient sucre = Ingredient.builder().nom("Sucre").unite("kg").quantiteStock(20.0).seuilAlerte(5.0).build();
        Ingredient poisChiches = Ingredient.builder().nom("Pois chiches").unite("kg").quantiteStock(14.0).seuilAlerte(4.0).build();
        Ingredient oignonsRouges = Ingredient.builder().nom("Oignons rouges").unite("kg").quantiteStock(22.0).seuilAlerte(5.0).build();
        Ingredient mentheFraiche = Ingredient.builder().nom("Menthe fraîche").unite("bottes").quantiteStock(35.0).seuilAlerte(10.0).build();
        Ingredient citronsFrais = Ingredient.builder().nom("Citrons frais").unite("kg").quantiteStock(16.0).seuilAlerte(4.0).build();

        // Fiches techniques : association des ingrédients clés aux plats phares
        semoule.getPlats().addAll(List.of(c.couscousAgneau, c.couscousMerou));
        agneau.getPlats().addAll(List.of(c.couscousAgneau, c.cotelettesAgneau, c.patesFelFell));
        poisChiches.getPlats().add(c.couscousAgneau);
        merguez.getPlats().addAll(List.of(c.ojjaMerguez, c.mixGrill));
        crevettes.getPlats().addAll(List.of(c.ojjaCrevettes, c.brikCrevettes, c.patesFruitsMer, c.pizzaFruitsMer));
        harissa.getPlats().addAll(List.of(c.ojjaMerguez, c.ojjaCrevettes, c.kaftejiEscalope, c.makloub));
        thon.getPlats().addAll(List.of(c.brikThon, c.saladeMechouia, c.pizzaNeptune, c.chapatiMahdia, c.trioFricasses));
        feuillesBrik.getPlats().addAll(List.of(c.brikThon, c.brikCrevettes, c.doigtsFatma));
        mozzarella.getPlats().addAll(List.of(c.pizzaFruitsMer, c.pizza4Fromages, c.pizzaNeptune, c.pizzaFermiere, c.calzone));
        mascarpone.getPlats().add(c.tiramisu);
        cafeGrains.getPlats().addAll(List.of(c.tiramisu, c.expressoIlly));
        pignons.getPlats().addAll(List.of(c.thePignons, c.assidaZgougou));
        mentheFraiche.getPlats().addAll(List.of(c.thePignons, c.theAmandes));
        citronsFrais.getPlats().add(c.citronnade);

        ingredientRepository.saveAll(List.of(
                merguez, crevettes, pignons,
                semoule, huileOlive, farine, mozzarella, harissa, thon, oeufs,
                agneau, poulet, tomateConcentree, pommesDeTerre, piments,
                mascarpone, cafeGrains, feuillesBrik, lait, beurre, sucre,
                poisChiches, oignonsRouges, mentheFraiche, citronsFrais
        ));
    }

    private LocalDateTime serviceTime(LocalDateTime now, int daysAgo, int hour, int minute) {
        return now.minusDays(daysAgo).withHour(hour).withMinute(minute).withSecond(0).withNano(0);
    }

    private TableRestaurant findTableByNumero(List<TableRestaurant> tables, int numero, TableRestaurant fallback) {
        return tables.stream()
                .filter(t -> Integer.valueOf(numero).equals(t.getNumero()))
                .findFirst()
                .orElse(fallback);
    }

    private void seedLivraison(String adresse, LocalDateTime dateCreation, StatutLivraison statut, Livreur livreur) {
        livraisonRepository.save(Livraison.builder()
                .adresse(adresse)
                .dateCreation(dateCreation)
                .statut(statut)
                .livreur(livreur)
                .build());
    }

    private void seedCommande(String client, String tel, TypeCommande type, StatutCommande statut,
                              LocalDateTime date, List<LigneItem> items) {
        Commande commande = Commande.builder()
                .nomClient(client)
                .telephoneClient(tel)
                .typeCommande(type)
                .statut(statut)
                .dateHeureCommande(date)
                .lignesCommande(new ArrayList<>())
                .build();

        double total = 0.0;
        for (LigneItem item : items) {
            double sousTotal = item.plat().getPrix() * item.quantite();
            total += sousTotal;
            commande.getLignesCommande().add(LigneCommande.builder()
                    .commande(commande)
                    .plat(item.plat())
                    .quantite(item.quantite())
                    .prixUnitaire(item.plat().getPrix())
                    .sousTotal(sousTotal)
                    .build());
        }
        commande.setTotal(total);
        commandeRepository.save(commande);
    }

    private record LigneItem(Plat plat, int quantite) {}

    private record CatalogRefs(
            Plat couscousAgneau, Plat couscousMerou, Plat ojjaMerguez, Plat ojjaCrevettes, Plat kaftejiEscalope,
            Plat kamounia, Plat patesFelFell, Plat patesFruitsMer, Plat rizDjerbien,
            Plat saladeTunisienne, Plat saladeMechouia, Plat brikThon, Plat brikCrevettes, Plat doigtsFatma, Plat chorba,
            Plat mixGrill, Plat cotelettesAgneau, Plat escalopePanee, Plat brochettesPoulet,
            Plat pizzaFruitsMer, Plat pizza4Fromages, Plat pizzaNeptune, Plat pizzaFermiere, Plat calzone, Plat spaghettiBolo,
            Plat makloub, Plat chapatiMahdia, Plat mlawiEscalope, Plat trioFricasses,
            Plat tiramisu, Plat cheesecake, Plat assidaZgougou, Plat fondantChocolat,
            Plat thePignons, Plat theAmandes, Plat citronnade, Plat expressoIlly, Plat eauSafia, Plat bogaCidre
    ) {}
}
