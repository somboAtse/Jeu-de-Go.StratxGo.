// Media query, pour le canva. 

function redimensionner_plateau() {
    let largeurFenetre = window.innerWidth;
    let nouvelleTaille;

    // Définition des paliers (Breakpoints Bootstrap classiques)
    if (largeurFenetre < 768) {
        nouvelleTaille = 400; // Téléphone
    } else {
        nouvelleTaille = 500; // Ordinateur
    }

    // On ne recalcule et redessine que si la taille doit vraiment changer
    if (canvas.width !== nouvelleTaille) {
        canvas.width = nouvelleTaille;
        canvas.height = nouvelleTaille;
        
        // On met à jour la variable de Go.js pour que les clics restent précis
        tailleCase = canvas.width / taille; 
        
        // On redessine le plateau avec les nouvelles dimensions
        dessiner_plateau();
    }
}

// On écoute les changements de taille de la fenêtre en temps réel
window.addEventListener('resize', redimensionner_plateau);

// On lance la fonction une première fois au chargement de la page
document.addEventListener('DOMContentLoaded', redimensionner_plateau);













//  CONSTANTES ET ELEMENTS
let modale
document.addEventListener('DOMContentLoaded', launchModal);

// modal
const choix_mode_JvI = document.getElementById("choix_mode_JvI");
const choix_mode_JvJ = document.getElementById("choix_mode_JvJ");
const blocJ2 = document.getElementById("divJ2");
const nomJ2=document.getElementById("joueur2");
const nomJ1Help=document.getElementById("nomJ1Help");
const blocIA=document.getElementById("divIA");

choix_mode_JvI.addEventListener("change", blocJ2_show);
choix_mode_JvJ.addEventListener("change", blocJ2_show);



const chckbox_handicap=document.getElementById("chckbox_handicap");
const blocHandicap=document.getElementById("blocHandicap");
const nbHandicap=document.getElementById("nbHandicap");
const handicapMax=document.getElementById("handicapMax");
const aff_Komi=document.getElementById("komi");

chckbox_handicap.addEventListener("change", choixHandicap);


const plateau9=document.getElementById("plateau9");
const plateau13=document.getElementById("plateau13");
const plateau19=document.getElementById("plateau19");

plateau9.addEventListener("change",maxhandi);
plateau19.addEventListener("change", maxhandi);
plateau13.addEventListener("change", maxhandi);


const modalForm=document.getElementById("modalForm");
const gameInterface = document.getElementById("gameInterface");
let nomNoir;
let nomBlanc;

modalForm.addEventListener('submit',lancerPartie);

// FONCTIONS

function launchModal(){ //forcer l'ouverture de la modale au chargement de la page
    modale= new bootstrap.Modal(document.getElementById('modalConfigPartie'), {
        keyboard: false
    });
    modale.show();
}


function blocJ2_show(){ //affiche ou pas, les inputs j2 ou IA
    if (choix_mode_JvI.checked){
        mode_IA= true // on enregistre que c'est une IA 
        
        // retrait de l'input du j2 
        blocJ2.classList.add("d-none"); 
        nomJ2.required=false;
        nomJ1Help.classList.add("d-none");

        //Ajout de l'input d'IA
        blocIA.classList.remove("d-none");
    }else {
        mode_IA= false // on enregistre que ce n'est pas une IA

        // retrait de l'input du j2 
        blocJ2.classList.remove("d-none");
        nomJ2.required=true;
        nomJ1Help.classList.remove("d-none");

        //retrait de l'input d'IA
        blocIA.classList.add("d-none");
    }
}


function choixHandicap(){ // affiche le bloc choix d'handicap si la case est coché
    
    if (chckbox_handicap.checked){
        blocHandicap.classList.remove("d-none");
        nbHandicap.required= true;
        aff_Komi.innerText="0.5";
    }else {
        blocHandicap.classList.add("d-none");
        nbHandicap.required= false;
        aff_Komi.innerText="7.5";
    }
}


function maxhandi(){ // regulateur du maximum d'handicap selon la taille du plateau 
    if(plateau9.checked){
        handicapMax.innerText="4";
        nbHandicap.max="4";
    } else if (plateau13.checked){
        handicapMax.innerText="5";
        nbHandicap.max="5";
    } else{
        handicapMax.innerText="9";
        nbHandicap.max="9";
    }
}


function lancerPartie(event){

    //fermer la modale 
    event.preventDefault();// fermer la modale sans recharger la page
    document.activeElement.blur();
    modale.hide();
    gameInterface.classList.remove("d-none");

    //////recuperation des inputs\\\\\\

    // Les noms
    nomNoir=document.getElementById("joueur1").value;

    if (mode_IA) {
        // attribution du nom de l'IA
        let niveau = document.getElementById("niveauIA").value;
        if (niveau === "1") {
            nomBlanc = "Rantanplan";
        } else if (niveau === "2") {
            nomBlanc = "Atari";
        } else if (niveau === "3") {
            nomBlanc = "Joseki";
        }
    } else {
        // nom du j2
        nomBlanc = document.getElementById("joueur2").value;
    }

    // on les ajoutes au panneaux des scores
    document.getElementById('nom-noir').innerText = nomNoir + ":";
    document.getElementById('nom-blanc').innerText = nomBlanc + ":";

    //La taille du plateau
    if(plateau9.checked){
        changerTaille(10);
    } else if (plateau13.checked){
        changerTaille(14);
    } else{
        changerTaille(20);
    }

    //Le handicap
    if (chckbox_handicap.checked){
        poser_pion_handicap(nbHandicap.value)
    }

    // Initialisation du plateau
    dessiner_plateau()

    // remise en place de la croix de fermeture pour les prochaine ouverture
    document.getElementById("closer").classList.remove("d-none");

    // retrait des boutons prochaine ouverture
    document.getElementById("retourAcc").classList.add("d-none");
    document.getElementById("retourHist").classList.add("d-none");
    document.getElementById("retourRules").classList.add("d-none");


}























































