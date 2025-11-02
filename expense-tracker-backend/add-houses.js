// add-houses.js
// Script pour créer les maisons

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// Initialiser Firebase Admin (si pas déjà fait)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

// Tes maisons
const HOUSES = [
  {
    name: "Maison Dakar",
    location: "Dakar",
    description: "Résidence principale",
  },
  { name: "Maison 2", location: "Autre", description: "Résidence secondaire" },
];

async function addHouses() {
  console.log("🏠 Ajout des maisons...\n");

  try {
    // Récupérer l'ID de l'admin (le créateur)
    const usersSnapshot = await db
      .collection("users")
      .where("role", "==", "admin")
      .limit(1)
      .get();

    if (usersSnapshot.empty) {
      console.error("❌ Aucun admin trouvé. Exécute d'abord init-firestore.js");
      process.exit(1);
    }

    const adminId = usersSnapshot.docs[0].id;
    console.log(`👤 Admin ID: ${adminId}\n`);

    // Créer chaque maison
    for (const house of HOUSES) {
      const houseRef = await db.collection("houses").add({
        name: house.name,
        location: house.location,
        description: house.description,
        createdBy: adminId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        isActive: true,
      });

      console.log(`✅ ${house.name} créée`);
      console.log(`   📝 ID: ${houseRef.id}`);
      console.log(`   📍 ${house.location}\n`);
    }

    console.log("✨ Maisons ajoutées avec succès !");
    console.log(
      "\n🎯 Prochaine étape : Créer un utilisateur pour chaque maison"
    );
  } catch (error) {
    console.error("❌ Erreur lors de l'ajout des maisons :", error);
    process.exit(1);
  }

  process.exit(0);
}

// Lancer l'ajout
addHouses();
