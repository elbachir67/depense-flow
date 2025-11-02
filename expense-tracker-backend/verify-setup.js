// verify-setup.js
// Script pour vérifier que tout est bien configuré

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// Initialiser Firebase Admin (si pas déjà fait)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

async function verifySetup() {
  console.log("🔍 Vérification de la configuration...\n");

  try {
    let allGood = true;

    // 1. Vérifier les catégories
    console.log("📂 Catégories :");
    const categoriesSnapshot = await db.collection("categories").get();
    console.log(`   ✅ ${categoriesSnapshot.size} catégorie(s) trouvée(s)`);
    categoriesSnapshot.forEach(doc => {
      console.log(`      - ${doc.data().icon} ${doc.data().name}`);
    });

    if (categoriesSnapshot.size === 0) {
      console.log("   ⚠️  Aucune catégorie trouvée !");
      allGood = false;
    }

    // 2. Vérifier les utilisateurs
    console.log("\n👥 Utilisateurs :");
    const usersSnapshot = await db.collection("users").get();
    console.log(`   ✅ ${usersSnapshot.size} utilisateur(s) trouvé(s)`);

    let adminCount = 0;
    let userCount = 0;

    usersSnapshot.forEach(doc => {
      const user = doc.data();
      if (user.role === "admin") {
        console.log(`      - 👑 ${user.name} (Code: ${user.code}) - ADMIN`);
        adminCount++;
      } else {
        console.log(`      - 👤 ${user.name} (Code: ${user.code})`);
        userCount++;
      }
    });

    if (adminCount === 0) {
      console.log("   ⚠️  Aucun admin trouvé !");
      allGood = false;
    }

    // 3. Vérifier les maisons
    console.log("\n🏠 Maisons :");
    const housesSnapshot = await db.collection("houses").get();
    console.log(`   ✅ ${housesSnapshot.size} maison(s) trouvée(s)`);
    housesSnapshot.forEach(doc => {
      const house = doc.data();
      console.log(`      - ${house.name} (${house.location})`);
    });

    if (housesSnapshot.size === 0) {
      console.log("   ⚠️  Aucune maison trouvée !");
      allGood = false;
    }

    // 4. Vérifier les collections vides (normal)
    console.log("\n📊 Collections vides (normal pour l'instant) :");

    const expensesSnapshot = await db.collection("expenses").get();
    console.log(`   - Dépenses: ${expensesSnapshot.size}`);

    const labelsSnapshot = await db.collection("labels").get();
    console.log(`   - Labels: ${labelsSnapshot.size}`);

    const budgetsSnapshot = await db.collection("budgets").get();
    console.log(`   - Budgets: ${budgetsSnapshot.size}`);

    // Résumé final
    console.log("\n" + "=".repeat(50));
    if (allGood) {
      console.log("✅ TOUT EST PRÊT !");
      console.log("\n📋 CODES DE CONNEXION :");
      usersSnapshot.forEach(doc => {
        const user = doc.data();
        const emoji = user.role === "admin" ? "👑" : "👤";
        console.log(`   ${emoji} ${user.name}: ${user.code}`);
      });
      console.log("\n🎯 Prochaine étape : Créer l'app React Native !");
    } else {
      console.log("⚠️  CONFIGURATION INCOMPLÈTE");
      console.log("   Vérifie les warnings ci-dessus");
    }
    console.log("=".repeat(50));
  } catch (error) {
    console.error("❌ Erreur lors de la vérification :", error);
    process.exit(1);
  }

  process.exit(0);
}

// Lancer la vérification
verifySetup();
