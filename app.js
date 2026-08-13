// адрес api
// adresse de l'api
const urlApi = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const contenu = document.querySelector("main");

// показывает форму поиска
// affiche le formulaire de recherche
function afficherRecherche() {
    const formulaire = document.getElementById("form");
    const recherche = document.getElementById("search");

    formulaire.style.display = "flex";
    formulaire.style.flexDirection = "column";
    formulaire.style.gap = "16px";
    formulaire.style.width = "45%";

    // скрыть страницу рецепта
    // masquer la page de la recette
    const exemple = document.querySelector("main > section.card");

    if (exemple) {
        exemple.style.display = "none";
    }

    // отправка формы
    // soumission du formulaire
    formulaire.addEventListener("submit", function (e) {
        e.preventDefault();

        // получить текст из поля поиска
        // récupérer le texte du champ de recherche
        let texte = recherche.value;
        texte = texte.trim();

        if (texte != "") {
            chercherRecette(texte);
        }
    });
}

// получает рецепт из api
// récupère une recette depuis l'api
function chercherRecette(texte) {
    fetch(urlApi + encodeURIComponent(texte))
        .then(function (reponse) {
            // преобразовать ответ api в json
            // transformer la réponse de l'api en json
            return reponse.json();
        })
        .then(function (donnees) {
            // проверить, был ли найден рецепт
            // vérifier si une recette a été trouvée
            if (!donnees.meals) {
                const erreur = document.getElementById("search-error");

                if (erreur) {
                    erreur.style.display = "block";
                }

                return;
            }

            // взять первый найденный рецепт
            // prendre la première recette trouvée
            const recette = donnees.meals[0];

            afficherRecette(recette);
        })
        .catch(function (erreur) {
            // вывести ошибку в консоль
            // afficher l'erreur dans la console
            console.log("y a eu une erreur : " + erreur);
        });
}

// получает ингредиенты рецепта
// récupère les ingrédients de la recette
function recupererIngredients(recette) {
    const ingredients = [];

    // themealdb может содержать до 20 ингредиентов
    // themealdb peut contenir jusqu'à 20 ingrédients
    for (let i = 1; i <= 20; i++) {
        const ingredient = recette["strIngredient" + i];
        const quantite = recette["strMeasure" + i];

        // проверить, что ингредиент существует и не пустой
        // vérifier que l'ingrédient existe et n'est pas vide
        if (ingredient && ingredient.trim() !== "") {
            let quantiteFinale = "";

            if (quantite) {
                quantiteFinale = quantite.trim();
            }

            ingredients.push({
                nom: ingredient.trim(),
                quantite: quantiteFinale
            });
        }
    }

    return ingredients;
}

// получает шаги приготовления
// récupère les étapes de préparation
function recupererEtapes(recette) {
    const etapes = [];

    // если инструкции отсутствуют, вернуть пустой массив
    // si les instructions sont absentes, retourner un tableau vide
    if (!recette.strInstructions) {
        return etapes;
    }

    // разделить инструкции по переносам строки
    // séparer les instructions par les retours à la ligne
    const etapesBrutes = recette.strInstructions.split("\n");

    for (let i = 0; i < etapesBrutes.length; i++) {
        const etape = etapesBrutes[i].trim();

        // добавить только непустые шаги
        // ajouter uniquement les étapes non vides
        if (etape.length > 0) {
            etapes.push(etape);
        }
    }

    return etapes;
}


// выводит рецепт на страницу
// affiche la recette sur la page
function afficherRecette(recette) {
    const ingredients = recupererIngredients(recette);
    const etapes = recupererEtapes(recette);

    // настроить расположение содержимого
    // configurer la disposition du contenu
    contenu.style.minHeight = "auto";
    contenu.style.alignItems = "flex-start";

    // создать основную секцию карточки
    // créer la section principale de la carte
    const section = document.createElement("section");
    section.className = "card";
    section.style.gridTemplateRows = "5fr 7fr";

    // создать блок с фотографией
    // créer le bloc avec la photo
    const illustration = document.createElement("div");
    illustration.className = "illustration";
    illustration.style.background =
        "center / cover no-repeat url('" + recette.strMealThumb + "')";

    section.appendChild(illustration);

    // создать блок с содержимым рецепта
    // créer le bloc avec le contenu de la recette
    const cardContent = document.createElement("div");
    cardContent.className = "card-content";

    // создать заголовок рецепта
    // créer le titre de la recette
    const titre = document.createElement("h1");
    titre.className = "text-preset-1 stone-900-text";
    titre.textContent = recette.strMeal;
    cardContent.appendChild(titre);

    // создать метки категории и страны
    // créer les étiquettes de catégorie et de pays
    const chipsDiv = document.createElement("div");
    chipsDiv.className = "card-chips";

    if (recette.strCategory) {
        const chipCategorie = document.createElement("span");
        chipCategorie.className =
            "chip lime-100 stone-900-text text-preset-4-bold";
        chipCategorie.textContent = recette.strCategory;
        chipsDiv.appendChild(chipCategorie);
    }

    if (recette.strArea) {
        const chipArea = document.createElement("span");
        chipArea.className =
            "chip yellow-100 stone-900-text text-preset-4-bold";
        chipArea.textContent = recette.strArea;
        chipsDiv.appendChild(chipArea);
    }

    cardContent.appendChild(chipsDiv);

    // создать заголовок ингредиентов
    // créer le titre des ingrédients
    const titreIngredients = document.createElement("h2");
    titreIngredients.className = "text-preset-2 brown-800-text";
    titreIngredients.textContent = "Ingredients";
    cardContent.appendChild(titreIngredients);

    // создать таблицу ингредиентов
    // créer le tableau des ingrédients
    const table = document.createElement("table");
    table.className = "card-ingredients-table";

    const tbody = document.createElement("tbody");

    ingredients.forEach(function (ingredient) {
        const tr = document.createElement("tr");

        // название ингредиента
        // nom de l'ingrédient
        const th = document.createElement("th");
        th.scope = "row";

        const spanNom = document.createElement("span");
        spanNom.className = "stone-600-text";
        spanNom.textContent = ingredient.nom;

        th.appendChild(spanNom);

        // количество ингредиента
        // quantité de l'ingrédient
        const td = document.createElement("td");

        const spanQuantite = document.createElement("span");
        spanQuantite.className = "brown-800-text bold";
        spanQuantite.textContent = ingredient.quantite;

        td.appendChild(spanQuantite);

        tr.appendChild(th);
        tr.appendChild(td);
        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    cardContent.appendChild(table);

    // создать заголовок инструкций
    // créer le titre des instructions
    const titreInstructions = document.createElement("h2");
    titreInstructions.className = "text-preset-2 brown-800-text";
    titreInstructions.textContent = "Instructions";
    cardContent.appendChild(titreInstructions);

    // создать список шагов
    // créer la liste des étapes
    const ul = document.createElement("ul");
    ul.className = "card-instructions-list";

    etapes.forEach(function (etape) {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.className = "stone-600-text text-preset-body";
        span.textContent = etape;

        li.appendChild(span);
        ul.appendChild(li);
    });

    cardContent.appendChild(ul);

    // добавить ссылку на youtube
    // ajouter le lien youtube
    if (recette.strYoutube) {
        const aideDiv = document.createElement("div");
        aideDiv.className = "card-help";

        const titreAide = document.createElement("h3");
        titreAide.className = "text-preset-3 rose-800-text";
        titreAide.textContent = "Help";
        aideDiv.appendChild(titreAide);

        const listeAide = document.createElement("ul");
        listeAide.className = "card-help-list";

        const liAide = document.createElement("li");

        const labelYoutube = document.createElement("span");
        labelYoutube.className = "bold stone-600-text";
        labelYoutube.textContent = "Youtube:";

        liAide.appendChild(labelYoutube);

        const lienYoutube = document.createElement("a");
        lienYoutube.className = "link";
        lienYoutube.href = recette.strYoutube;
        lienYoutube.target = "_blank";
        lienYoutube.textContent = recette.strYoutube;

        liAide.appendChild(lienYoutube);
        listeAide.appendChild(liAide);
        aideDiv.appendChild(listeAide);
        cardContent.appendChild(aideDiv);
    }

    section.appendChild(cardContent);

    // очистить страницу и добавить новую карточку
    // vider la page et ajouter la nouvelle carte
    contenu.innerHTML = "";
    contenu.appendChild(section);
}


// загрузка страницы
// chargement de la page
document.addEventListener("DOMContentLoaded", afficherRecherche);