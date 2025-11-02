// add-users.js
// Script pour créer des utilisateurs pour chaque maison

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// Initialiser Firebase Admin (si pas déjà fait)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

// Fonction pour créer un utilisateur
async function createUser(name, code, houseId, houseName) {
  try {
    const userRef = await db.collection("users").add({
      name: name,
      code: code,
      role: "user",
      houseId: houseId,
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ ${name} créé`);
    console.log(`   🔑 Code: ${code}`);
    console.log(`   🏠 Maison: ${houseName}`);
    console.log(`   📝 ID: ${userRef.id}\n`);

    return userRef.id;
  } catch (error) {
    console.error(`❌ Erreur lors de la création de ${name}:`, error);
    throw error;
  }
}

async function addUsers() {
  console.log("👥 Création des utilisateurs...\n");

  try {
    // Récupérer les maisons
    const housesSnapshot = await db.collection("houses").get();

    if (housesSnapshot.empty) {
      console.error("❌ Aucune maison trouvée. Exécute d'abord add-houses.js");
      process.exit(1);
    }

    const houses = [];
    housesSnapshot.forEach(doc => {
      houses.push({ id: doc.id, ...doc.data() });
    });

    console.log(`🏠 ${houses.length} maison(s) trouvée(s)\n`);

    // Créer un utilisateur pour chaque maison
    let codeCounter = 5000; // Commence à 5000 pour les users normaux

    for (const house of houses) {
      const userName = `User ${house.name}`;
      const userCode = codeCounter.toString();

      await createUser(userName, userCode, house.id, house.name);
      codeCounter++;
    }

    console.log("✨ Utilisateurs créés avec succès !");
    console.log("\n📋 RÉCAPITULATIF DES CODES :");
    console.log("   Admin: 1234");

    codeCounter = 5000;
    for (const house of houses) {
      console.log(`   ${house.name}: ${codeCounter}`);
      codeCounter++;
    }

    console.log("\n🎯 Prochaine étape : Créer l'app React Native !");
  } catch (error) {
    console.error("❌ Erreur lors de l'ajout des utilisateurs :", error);
    process.exit(1);
  }

  process.exit(0);
}

// Lancer l'ajout
addUsers();
