
Vide=0; //
ImgNoir=new Image();
ImgNoir.src="assets/img/Go_img/noir.webp";
ImgBlanc=new Image();
ImgBlanc.src="assets/img/Go_img/blanc.webp";
ImgHochi=new Image();
ImgHochi.src="assets/img/Go_img/hochi.webp";
ImgHochi.onload=function(){dessiner_plateau()};
bout_plateau=7;// sert a regarder les cases au bout du plateau pour calculer les voisins (mur invisible)

let plateau=[];
let taille=10; // plateau jeu 9*9 et 1 cases  pour  bout_plateau coté haut et gauche, les cases droites et basses ne seront pas affichées considérant ainsi la b
let tour=ImgNoir; //le pion qui joue 
canvas = document.getElementById('plateau'); //  le plateau sur la page 
ctx = canvas.getContext('2d'); //  "crayon pour dessiner sur le canvas"
let tailleCase = canvas.width / taille; // taille des carreaux 
let cpt_passer_tour=0; // compter le nombre de fois que le jour passe son tour
let prisonniersBlanc=0;  // compter les prisonniers
let prisonniersNoir=0;
let phase_pions_morts=false; // booleen pour savoir si on est à la fin du jeu jeu ou pas 
let libertes=[]; //enregistrer les libertés d'une pions et ses groupes
let groupe=[];
let KO = -1;// Pour l'instant elle n'existe pas 
let historique_coup=[]; // enregistrer chaque coups pour pouvoir les revisionner plus tard 
let curseur=0; // pour naviguer dans l'historique en fin de partie 
let mode_IA=false; // variable qui va vérifier si nous sommes en JvIA ou JvJ
let blacklist_IA = []; // La mémoire des coups interdits du tour
let graphique;


function initialisation_plateau(){
    plateau=[]
    for(let carre=0; carre<taille**2;carre++){// pour dectecter si on est au bout du plateau
        if (carre < taille ){ // bord du haut
            plateau[carre]=bout_plateau
        }
        // else if (carre>= (taille**2 - taille)){// bord bas
        //     plateau[carre]=bout_plateau
        // }
        else if ( carre % taille === 0) {
            plateau[carre]= bout_plateau;// bord Gauche
        }
        // on retire ce else if (et celui du haut) pour ne pas avoir de decalage a droite du plateau que les cases soient centrées. 
        // Vue que ces cases ne seront pas considerées commes des bord_plateau, elles seront actives mais pas dessinées (voir dessiner_plateau). 
        // Ne pose pas de probleme quand au calcul des voision si l'on est en bordure
        // else if (carre % taille === taille -1){
        //     plateau[carre]=bout_plateau
        // } 
        else{
            plateau[carre]=Vide
        }
    }
    sauvegarde_historique()
}


function dessiner_plateau(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    //pour desiner le plateau (dessin de lignes+pierres)
    afficher_hochi()
    for(let carre=0; carre<plateau.length;carre++){
        let colonne=carre%taille;
        let ligne=Math.floor(carre/taille); //arondir les nbr de lignes 
        let x= colonne*tailleCase;// tailleCase/2 pour que le cercle se dessine a l'intersection des cases
        let y= ligne*tailleCase;

        if(plateau[carre]!== bout_plateau){
            if (colonne<taille-1 && ligne<taille-1){ // si on est sur un plateau de 9*9, on dessine seulement 8 cases. la 9e case est active, mais n'est pas dessiné. ça corrige le bug de non affichage sur les bordures droite et basse
                ctx.strokeStyle="#000";// lignes du plateau dessiné en noir ctx=pinceau de dessin
                ctx.strokeRect(x, y, tailleCase,tailleCase)//(postion X, position Y,largeur,hauteur )
            }
            if (plateau[carre]=== ImgNoir || plateau[carre]===ImgBlanc){
                let image=plateau[carre]
                let taillePiere = tailleCase*0.7
                ctx.drawImage(image,x-taillePiere/2,y-taillePiere/2,taillePiere,taillePiere)
            }
        }
    }
}


function changerTaille(nvTaille){
    reset_affichage_interface()
    
    taille=nvTaille
    tailleCase=canvas.width/taille //recalculer la taille des cases dans le nouveau plateau

    // ré-initialise
    initialisation_plateau()
    init_graphique()
    tour=ImgNoir
    KO=-1
    prisonniersBlanc=0 
    prisonniersNoir=0
    afficher_Prisonnier_capturer()
    mise_a_jour_indicateur_tour()
    dessiner_plateau()
}


function touches(evenement){ // calcule la position du clic du joueur sur le plateau 
    let rect= canvas.getBoundingClientRect(); // recuperer la position du clic avec X et Y clientX= distance horizontale entre bord gauche et la souris, clientY distance verticale
    let sourisX=evenement.clientX - rect.left;
    let sourisY=evenement.clientY - rect.top;
    let colonne=Math.round(sourisX/tailleCase)
    let ligne=Math.round(sourisY/tailleCase)
    let carre=ligne*taille+colonne 
    jouer_coup(carre)
}  


function jouer_coup(carre) { // Le moteur du jeu
    cpt_passer_tour=0
    // phase fin de jeu, on retire les pions plutot que d'en rajouter
    if (phase_pions_morts){
        if (plateau[carre] === ImgNoir){
            prisonniersNoir++
            plateau[carre]=Vide
        } else if (plateau[carre] === ImgBlanc){
            prisonniersBlanc++
            plateau[carre]=Vide
        }
        dessiner_plateau()
        afficher_Prisonnier_capturer()
        return
    }
    // regle de Ko
    if(carre===KO){
        if (tour===ImgBlanc && mode_IA){ // si c'est une IA pas besoin de l'alert 
            blacklist_IA.push(carre); // On met la case en liste noire
            jouer_IA()
            return
        } else{
            alert('Coup interdit : Regles du KO!')
            return
        }
    }
    if(plateau[carre]===Vide){
        sauvegarde_historique();
        plateau[carre]=tour;

        let couleurEnnemi;
        if (tour===ImgNoir){
            couleurEnnemi=ImgBlanc;
        } else{
            couleurEnnemi=ImgNoir;
        };

        //capture et comptage des prisonniers
        prisonniers=capture(couleurEnnemi);
        if(couleurEnnemi===ImgNoir){ 
            prisonniersNoir = prisonniersNoir+prisonniers;
        }else{
            prisonniersBlanc = prisonniersBlanc+prisonniers;
        };
        
        memoire();
        compter_libertes(carre,tour);

        // Règle du suicide 
        if(libertes.length === 0 && prisonniers===0){
            plateau[carre]=Vide; //on dessine pas le pion suicidaire mais on dit a l'ordi qu'il existe pour afficher le popup 
            if (tour===ImgBlanc && mode_IA){ // si c'est une IA pas besoin de l'alert 
                blacklist_IA.push(carre); // On met la case en liste noire
                jouer_IA();
                return;
            }else{
                alert("Suicide,coup interdit!");
                return;
            };
            
        };
        
    //changement de joueur 
    tour=couleurEnnemi;
    blacklist_IA=[]; //remise à zéro de la blacklist si mode_ia
    rantanplan_gave_up=0;
    mise_a_jour_indicateur_tour()
    };

    //Actualisation du plateau et des scores 
    dessiner_plateau();
    afficher_Prisonnier_capturer();
    update_graphique()
    
    // appelle de l'IA si c'est son tour en JvIA
    if (tour === ImgBlanc && mode_IA) {
    jouer_IA();
    };
}


function dessiner_hochi(colonne,ligne){
    let x= colonne*tailleCase
    let y = ligne* tailleCase

    let tailleHochi=tailleCase*0.8
    ctx.drawImage(ImgHochi,x-tailleHochi/2,y-tailleHochi/2, tailleHochi,tailleHochi)
}


function afficher_hochi(){
    if (taille=== 10){
        dessiner_hochi(3,3)//en haut a gauche
        dessiner_hochi(3,7)//en haut a droite
        dessiner_hochi(7,3)// en bas a gauche 
        dessiner_hochi(7,7)// en bas a droite
    }
    else if (taille === 14){
        dessiner_hochi(4,4)//en haut a gauche
        dessiner_hochi(4,10)//en haut a droite
        dessiner_hochi(7,7)// au mileu
        dessiner_hochi(10,4)// en bas a gauche 
        dessiner_hochi(10,10)// en bas a droite
    }
    else if (taille === 20){
        dessiner_hochi(4,4)
        dessiner_hochi(4,10)
        dessiner_hochi(4,16)
        dessiner_hochi(10,4)
        dessiner_hochi(10,10)
        dessiner_hochi(10,16)
        dessiner_hochi(16,4)
        dessiner_hochi(16,10)
        dessiner_hochi(16,16)
    }
}


function poser_pion_handicap(pierres){
    pierres=parseInt(pierres)
    tour=ImgBlanc
    // appelle de l'ia si mode_ia=true 
    if (tour === ImgBlanc && mode_IA) {
    jouer_IA();
    };

    // PLATEAU 9x9
    if (taille === 10) {
        if (pierres >= 2) {
            plateau[3*taille+7] = ImgNoir; // Haut-Droite
            plateau[7*taille+3] = ImgNoir; // Bas-Gauche
        }
        if (pierres >= 3) {
            plateau[7*taille+7] = ImgNoir; // Bas-Droite
        }
        if (pierres >= 4) {
            plateau[3*taille+3] = ImgNoir; // Haut-Gauche
        }
    } 
    
    // PLATEAU 13x13
    else if (taille === 14) {
        if (pierres >= 2) {
            plateau[4*taille+10] = ImgNoir; // Haut-Droite
            plateau[10*taille+4] = ImgNoir; // Bas-Gauche
        }
        if (pierres >= 3) {
            plateau[10*taille+10] = ImgNoir; // Bas-Droite
        }
        if (pierres >= 4) {
            plateau[4*taille+4] = ImgNoir; // Haut-Gauche
        }
        if (pierres === 5) {
            plateau[7*taille+7] = ImgNoir; // Centre
        }
    } 
    
    // PLATEAU 19x19
    else if (taille === 20) {
        // Les 4 coins
        if (pierres >= 2) {
            plateau[4*taille+16] = ImgNoir; // Haut-Droite
            plateau[16*taille+4] = ImgNoir; // Bas-Gauche
        }
        if (pierres >= 3) {
            plateau[16*taille+16] = ImgNoir; // Bas-Droite
        }
        if (pierres >= 4) {
            plateau[4*taille+4] = ImgNoir; // Haut-Gauche
        }

        // Les bords latéraux 
        if (pierres >= 6) {
            plateau[10*taille+4] = ImgNoir; // Milieu-Gauche
            plateau[10*taille+16] = ImgNoir; // Milieu-Droite
        }

        // Les bords verticaux
        if (pierres >= 8) {
            plateau[4*taille+10] = ImgNoir; // Haut-Milieu
            plateau[16*taille+10] = ImgNoir; // Bas-Milieu
        }

        // L'exception du Centre (Tengen), uniquement pour les nombres impairs
        if (pierres === 5 || pierres === 7 || pierres === 9) {
            plateau[10*taille+10] = ImgNoir; // Centre
        }
    }
}


function memoire(){
    groupe=[]
    libertes=[]
}


function deja_dans_liste(liste,valeur){//fonction qui parcours le tableau pour verifier si il y'a deja un pion ou pas
    for(let i=0; i<liste.length;i++){
        if (liste[i]=== valeur){
            return true;
        }
    }
    return false
}


function compter_libertes(carre,couleur){
    let pion=plateau[carre]// si on est sur le bord du plateau on s'arrete
    if(pion=== bout_plateau){
        return;
    }
    if ( pion === Vide){
        if (deja_dans_liste(libertes,carre)===false){
            libertes[libertes.length]= carre
        }
    }
    else if(pion===couleur){
        if (deja_dans_liste(groupe,carre)===false){
            groupe[groupe.length]= carre // ajouter les pion dans le groupe manuellement

            compter_libertes(carre-taille,couleur) // rechercher les pierres sur les voisins :Haut 
            compter_libertes(carre+taille,couleur)// en bas
            compter_libertes(carre-1,couleur)// gauche
            compter_libertes(carre+1,couleur)// a droite
        }
    }
}


function enlever_pion(){
    for(let i=0;i<groupe.length;i++){ //si le groupe a 0 libertés => supprimer du plateau
        plateau[groupe[i]]=Vide
    }
}


function capture(couleurEnnemi){
    let pion_enlever_ce_tour =0 // pour la regle de KO 
    let dernier_pion_enlever=-1

    for(let carre=0; carre<plateau.length;carre++){
        if(plateau[carre]=== couleurEnnemi){
            memoire()
            compter_libertes(carre,couleurEnnemi)

            if (libertes.length === 0 ){
                if (groupe.length === 1) {// si il y a qu'un seul pion adversaire dans le groupe
                    dernier_pion_enlever=groupe[0]
                    }
                pion_enlever_ce_tour=pion_enlever_ce_tour+groupe.length
                enlever_pion()
            }
        }
    }
    if (pion_enlever_ce_tour===1){
        KO=dernier_pion_enlever
    } else {
        KO=-1
    }
    return pion_enlever_ce_tour
}


function analyser_territoire(carre) {
    let pion = plateau[carre];
    if (pion === bout_plateau) return;

    if (pion === ImgNoir || pion === ImgBlanc) {
        if (deja_dans_liste(libertes, pion) === false) {
            libertes[libertes.length] = pion; 
        }
    }
    else if (pion === Vide) {
        if (deja_dans_liste(groupe, carre) === false) {
            groupe[groupe.length] = carre; // On ajoute la case vide au groupe
            analyser_territoire(carre - taille);
            analyser_territoire(carre + taille);
            analyser_territoire(carre - 1);
            analyser_territoire(carre + 1);
        }
    }
}


function calculer_territoire(){
    cptNoir=0
    cptBlanc=0
    let deja_compte=[] // pour ne pas compter deux fois le même territoire
    for (let i=0;i<plateau.length;i++){
        if (plateau[i]===Vide && deja_dans_liste(deja_compte,i)=== false){
            memoire()
            analyser_territoire(i)

            for (let j = 0; j < groupe.length; j++) {
                deja_compte.push(groupe[j]);
            }
            let voisinNoir=deja_dans_liste(libertes,ImgNoir)
            let voisinBlanc=deja_dans_liste(libertes,ImgBlanc)
            if(voisinNoir===true && voisinBlanc===false){
                cptNoir+=groupe.length
            }
            else if (voisinBlanc === true && voisinNoir === false){
                cptBlanc+=groupe.length
            }
        }

    }
    document.getElementById('score-noir').innerText = cptNoir;
    document.getElementById('score-blanc').innerText = cptBlanc;
}


function  Passer_tour(){
    if (mode_IA){
        tour=ImgBlanc
        jouer_IA()
    } else{
        if (tour===ImgBlanc){
            tour=ImgNoir
        } else { 
            tour=ImgBlanc
        }
    }
    mise_a_jour_indicateur_tour()
    update_graphique()

    cpt_passer_tour=cpt_passer_tour+1
    if (cpt_passer_tour===2){
        fin_de_partie()}
    return tour     
}


function afficher_Prisonnier_capturer(){ 
    document.getElementById('prisonniersNoir').innerText = prisonniersNoir;
    document.getElementById('prisonniersBlanc').innerText = prisonniersBlanc;
}


function fin_de_partie(){
    phase_pions_morts=true
    document.getElementById('gameBtn').innerHTML =
      `<div class="alert alert-warning small" id="warning">Cliquez sur les pierres mortes pour les retirer, puis validez.</div>
        <button id="valider-score" class="btn btn-success w-100 fw-bold py-3 shadow" onclick="valider_scores()">VALIDER LES SCORES</button> `;
    alert("Retirez les pierres mortes du plateau avant le calcul final.");
}

function mise_a_jour_indicateur_tour() {
    if (tour === ImgNoir) {
        document.getElementById('bloc-noir').classList.add('tour-actif');
        document.getElementById('bloc-blanc').classList.remove('tour-actif');
    } else {
        document.getElementById('bloc-blanc').classList.add('tour-actif');
        document.getElementById('bloc-noir').classList.remove('tour-actif');
    }
}


function valider_scores(){
    phase_pions_morts=false
    sauvegarde_historique()
    calculer_territoire()
    let valeurKomi=parseFloat(document.getElementById('komi').innerText)

    let totalNoir=prisonniersBlanc+cptNoir
    let totalBlanc=prisonniersNoir+cptBlanc+valeurKomi
    let gagnant=0
    const Graphique=document.getElementById('graph-container-desktop')
    const zoneGraphique=document.getElementById('zone_graphique_finale')

    if (totalNoir>totalBlanc){
        gagnant=nomNoir
    } else{
        gagnant=nomBlanc
    }

    zoneGraphique.appendChild(Graphique) // Déplacer le graphique dans la zone dédiée 
    Graphique.classList.remove("d-none"); // Afficher le graphique
    Graphique.classList.add("d-lg-flex")

    document.getElementById('details-score').innerHTML ="Score final : <br> "+nomNoir+ " : "+totalNoir+ " points <br>"+nomBlanc+ " : "+totalBlanc+ " points. " ;
    document.getElementById('titre-gagnant').innerHTML = "Le gagnant est : " + gagnant + " <hr> ";

    document.getElementById('gameBtn').style.display = "none"; // Masquer les boutons de jeu
    document.getElementById("resultat-final").style.display = "flex";


    document.getElementById("plateau").style.opacity = "0.3"; // Rendre le plateau plus transparent
    document.getElementById("affichage-scores").style.opacity = "0.3"; 

    document.getElementById("plateau").style.pointerEvents = "none"; // pour ne plus pouvoir interagir avec le plateau si c'est la fin de partie 

}

canvas.addEventListener('click', touches);


// Logique IA 

function jouer_IA() { //attribution de l'IA
    if (nomBlanc === "Joseki") {
        setTimeout(joseki, 500);
    } else if (nomBlanc === "Atari") {
        setTimeout(atari, 500);
    } else {
        setTimeout(rantanplan, 500); // Le choix par défaut
    }
}

// RANTANPLAN  (facile )
function rantanplan(){
    if(blacklist_IA.length < 50){ 
        let coup_possible=[];
        for (let carre = 0; carre < plateau.length ; carre++){
            //verifie si la case est vide et que ce n'est pas dans la black liste
            if (plateau[carre]===Vide && !blacklist_IA.includes(carre)){
                coup_possible.push(carre);
            };
        };

        let carre= coup_possible[Math.floor(Math.random()*coup_possible.length)];
        jouer_coup(carre);
    }else{
        alert( nomBlanc + " Abandonne");
        fin_de_partie();
    };
    
}

// ATARI (moyen)
function atari(){ 
    // SECURITE : si on a bloqué sur trop de coups, on passe au hasard
    if( blacklist_IA.length > 10){
        rantanplan();
        return;
    };

    //ATTAQUE, on cherche à savoir s'il y a un pions enemis qui n'a plus qu'une seul liberté, et on joue dessus.
    for (let carre=0; carre< plateau.length; carre++){
        if(plateau[carre]===ImgNoir){
            memoire();
            compter_libertes(carre,ImgNoir);
            // on verrifie qu'il n'y qu'une liberté, et que cette liberté n'est pas dans la blacklist 
            if (libertes.length===1 && !blacklist_IA.includes(libertes[0])){
                jouer_coup(libertes[0]);
                return;
            }
        }
    }

    //DEFENSE, on cherche à savoir s'il y a un pions alié qui n'a bientôt plus de liberté, et on cherche à augmenter. 
    for (let carre=0; carre< plateau.length; carre++){
        if(plateau[carre]===ImgBlanc){
            memoire();
            compter_libertes(carre,ImgBlanc);
            // on verrifie qu'il n'y qu'une liberté, et que cette liberté n'est pas dans la blacklist 
            if (libertes.length===1 && !blacklist_IA.includes(libertes[0])){
                jouer_coup(libertes[0]);
                return;
            }
        }
    }

    // Si rien n'est trouvé
    rantanplan();

}


// JOSEKI (difficile)
function joseki(){
    //SECURITE : Si l'ouverture est un piège, on passe au combat
    if( blacklist_IA.length > 0){
        atari();
        return;
    }
    //enregistrement des ouvertures selon la taille du plateau
    let ouvertures = [];
    if (taille=== 10){
        ouvertures = [3*taille+3,3*taille+7,7*taille+3,7*taille+7];
    }
    else if (taille === 14){
        ouvertures = [4*taille+4,4*taille+10,10*taille+4,10*taille+10];
    }
    else if (taille === 20){
        ouvertures = [4*taille+4,4*taille+16,16*taille+4,16*taille+16];
    }

    //Verifie que ces ouverture sont vide 
    let coup_possible=[]
    for (let i=0; i< ouvertures.length; i++) {
        if (plateau[ouvertures[i]]===Vide){
            coup_possible.push(ouvertures[i])
        }
    }

    if (coup_possible.length>0){
        let carre = coup_possible[Math.floor(Math.random()*coup_possible.length)];
        jouer_coup(carre);
    }else{ // si le ouvertures sont prisent on passe au combat
        atari();
    }

}



// HISTORIQUE, ANNULATION, REVISIONNAGE.
function sauvegarde_historique(){
    const coup = {
        plateau: [...plateau], 
        // les "..." sont le Spread Operator, sert à copier les élement d'un tableau, plutôt que d'en prendre la référence
        tour: tour,           
        KO: KO,               
        prisonniersNoir: prisonniersNoir,
        prisonniersBlanc: prisonniersBlanc,
    };
    historique_coup.push(coup)
}


function annuler_coup(){ // revenir en arrière si un coup a été fait par inadvertance 
    if (historique_coup.length===0){
        return;
    };
    let coup_precedent=historique_coup.pop()
    plateau=[...coup_precedent.plateau]
    tour=coup_precedent.tour
    KO=coup_precedent.KO
    prisonniersNoir = coup_precedent.prisonniersNoir
    prisonniersBlanc = coup_precedent.prisonniersBlanc
    
    if(mode_IA && historique_coup.length!=0){
        coup_precedent=historique_coup.pop()
        plateau=[...coup_precedent.plateau]
        tour=coup_precedent.tour
        KO=coup_precedent.KO
        prisonniersNoir = coup_precedent.prisonniersNoir
        prisonniersBlanc = coup_precedent.prisonniersBlanc
    }
    
    dessiner_plateau()
    afficher_Prisonnier_capturer()
    update_graphique()

}

function reset_affichage_interface() { // reset de l'interface du jeu, si le joueur clic sur rejouer une partie 
    document.getElementById("plateau").style.opacity = "1";
    document.getElementById("affichage-scores").style.opacity = "1";

    document.getElementById("resultat-final").style.display = "none";

    const gameBtn = document.getElementById('gameBtn');
    gameBtn.style.display = "flex";

    gameBtn.innerHTML = `
        <button class="btn w-100 fw-bold shadow-sm" onclick="Passer_tour()">Passer mon tour</button>
        <button class="btn w-100 fw-bold shadow-sm" onclick="annuler_coup()">Revenir en arrière</button>
        <button class="btn w-100 fw-bold shadow-sm" onclick="fin_de_partie()">Abandonner la partie</button>
    `;

    phase_pions_morts = false;
    historique_coup = [];
    curseur = 0;
    KO = -1;

    document.getElementById("plateau").style.pointerEvents = "auto"; // Le plateau redevient cliquable
    const Graphique=document.getElementById('graph-container-desktop');
    const zoneDroite=document.getElementById('control-panel')
    zoneDroite.appendChild(Graphique) // Remettre le graphique dans la colonne de droite

}


function replay(){ // passer à la page revisionnage du plateau, retrait de la page de fin de partie 
    curseur=0 
    document.getElementById("resultat-final").classList.add("d-none");
    document.getElementById("controles-replay").classList.remove("d-none");
    document.getElementById("warning").classList.add("d-none");
    document.getElementById("valider-score").classList.add("d-none");
    document.getElementById("graph-container-desktop").classList.add("d-none")
    document.getElementById("graph-container-desktop").classList.remove("d-lg-flex");
    document.getElementById("btn_graph").classList.add("d-none");

    document.getElementById("plateau").style.opacity = "1";
    document.getElementById("affichage-scores").style.opacity = "1";

    const coup=historique_coup[curseur];
    plateau=[...coup.plateau];
    tour=coup.tour;
    KO=coup.KO;
    prisonniersNoir = coup.prisonniersNoir;
    prisonniersBlanc = coup.prisonniersBlanc;
    dessiner_plateau();
    afficher_Prisonnier_capturer();
}

function coup_precedent(){// parcourir l'historique des coups pour retourner en arrière 
    if( curseur>0){
        curseur--
        const coup=historique_coup[curseur];
        plateau=[...coup.plateau];
        tour=coup.tour;
        KO=coup.KO;
        prisonniersNoir = coup.prisonniersNoir;
        prisonniersBlanc = coup.prisonniersBlanc;
        dessiner_plateau();
        afficher_Prisonnier_capturer();
    }
}

function coup_suivant(){// parcourir l'historique des coups pour avancer 
    if( curseur< historique_coup.length-1){
        curseur++
        const coup=historique_coup[curseur];
        plateau=[...coup.plateau];
        tour=coup.tour;
        KO=coup.KO;
        prisonniersNoir = coup.prisonniersNoir;
        prisonniersBlanc = coup.prisonniersBlanc;
        dessiner_plateau();
        afficher_Prisonnier_capturer();
    }
}


function retour(){ // Retour à la page de fin de partie
    document.getElementById("resultat-final").classList.remove("d-none");
    document.getElementById("controles-replay").classList.add("d-none");
    document.getElementById("warning").classList.remove("d-none");
    document.getElementById("valider-score").classList.remove("d-none");
    document.getElementById("graph-container-desktop").classList.remove("d-none")
    document.getElementById("graph-container-desktop").classList.add("d-lg-flex");
    document.getElementById("btn_graph").classList.remove("d-none");
    document.getElementById("plateau").style.opacity = "0.3";
    document.getElementById("affichage-scores").style.opacity = "0.3";
}


function init_graphique() {
    const ctxGraph = document.getElementById('graphique').getContext('2d');
    
    // Si un graphique existe déjà (relance de partie), on le détruit
    if (graphique) { graphique.destroy(); }

    graphique = new Chart(ctxGraph, {
        type: 'line',
        data: {
            labels: [0], // Numéro des tours
            datasets: [
                {
                    label: 'Prisonniers Noirs',
                    data: [0],
                    borderColor: '#333',
                    backgroundColor: '#333',
                    tension: 0.1
                },
                {
                    label: 'Prisonniers Blancs',
                    data: [0],
                    borderColor: '#945e05',
                    backgroundColor: '#f0d9b5',
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
}

function update_graphique() {
    if (!graphique) return;

    // On récupère les données depuis ton historique_coup
    const labels = historique_coup.map((_, index) => index);
    const dataNoir = historique_coup.map(coup => coup.prisonniersNoir);
    const dataBlanc = historique_coup.map(coup => coup.prisonniersBlanc);

    // On met à jour le graphique
    graphique.data.labels = labels;
    graphique.data.datasets[0].data = dataNoir;
    graphique.data.datasets[1].data = dataBlanc;
    
    graphique.update('none'); // 'none' pour une mise à jour fluide sans animation brutale
}