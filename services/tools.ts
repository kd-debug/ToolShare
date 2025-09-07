
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, serverTimestamp, query, where, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { Tool } from "@/types/tool";

type NewToolData = Omit<Tool, 'id' | 'rating' | 'reviews' | 'imageUrl' | 'owner'> & {
    ownerId: string;
    ownerName: string;
    ownerAvatar: string;
    imageFile: File;
};

type UpdateToolData = Partial<Omit<Tool, 'id' | 'rating' | 'reviews' | 'owner'>> & {
    imageFile?: File;
};


export async function addTool(toolData: NewToolData): Promise<string> {
    try {
        let imageUrl = "";
        
        if (toolData.imageFile) {
            const imageRef = ref(storage, `tools/${Date.now()}-${toolData.imageFile.name}`);
            const snapshot = await uploadBytes(imageRef, toolData.imageFile);
            imageUrl = await getDownloadURL(snapshot.ref);
        } else {
            throw new Error("Tool image is required.");
        }

        const docRef = await addDoc(collection(db, "tools"), {
            name: toolData.name,
            description: toolData.description,
            category: toolData.category,
            price: toolData.price,
            minRentDays: toolData.minRentDays,
            maxRentDays: toolData.maxRentDays,
            ownerAddress: toolData.ownerAddress,
            deliveryAvailable: toolData.deliveryAvailable,
            deliveryRadius: toolData.deliveryRadius,
            imageUrl: imageUrl,
            dataAiHint: toolData.dataAiHint,
            rating: 0,
            reviews: 0,
            status: "Available",
            earnings: 0,
            createdAt: serverTimestamp(),
            ownerId: toolData.ownerId,
        });
        return docRef.id;
    } catch (error: any) {
        console.error("Error adding document: ", error);
        throw new Error("Could not add the new tool to the database.");
    }
}

export async function updateTool(toolId: string, toolData: UpdateToolData): Promise<void> {
    try {
        const toolRef = doc(db, "tools", toolId);
        
        const updateData: any = { ...toolData, lastUpdatedAt: serverTimestamp() };
        delete updateData.imageFile;

        if (toolData.imageFile) {
            // First, delete the old image if it exists
            const toolSnap = await getDoc(toolRef);
            if (toolSnap.exists()) {
                const oldImageUrl = toolSnap.data().imageUrl;
                if (oldImageUrl) {
                    try {
                        const oldImageRef = ref(storage, oldImageUrl);
                        await deleteObject(oldImageRef);
                    } catch (e: any) {
                        if (e.code !== 'storage/object-not-found') {
                            console.error("Could not delete old image: ", e);
                        }
                    }
                }
            }

            // Now, upload the new image
            const imageRef = ref(storage, `tools/${Date.now()}-${toolData.imageFile.name}`);
            const snapshot = await uploadBytes(imageRef, toolData.imageFile);
            updateData.imageUrl = await getDownloadURL(snapshot.ref);
        }

        await updateDoc(toolRef, updateData);
    } catch (error: any) {
        console.error("Error updating document: ", error);
        throw new Error("Could not update the tool in the database.");
    }
}

export async function deleteTool(toolId: string): Promise<void> {
    try {
      const toolRef = doc(db, 'tools', toolId);
      const toolSnap = await getDoc(toolRef);
  
      if (!toolSnap.exists()) {
        throw new Error("Tool not found.");
      }
  
      const toolData = toolSnap.data();
      const imageUrl = toolData.imageUrl;
  
      if (imageUrl) {
        try {
          const imageRef = ref(storage, imageUrl);
          await deleteObject(imageRef);
        } catch (storageError: any) {
          if (storageError.code !== 'storage/object-not-found') {
            console.error("Error deleting tool image from storage: ", storageError);
          }
        }
      }
  
      await deleteDoc(toolRef);
      
    } catch (error: any) {
      console.error("Error deleting tool: ", error);
      throw new Error("Could not delete the tool.");
    }
  }

export async function getTools(): Promise<Tool[]> {
    const toolsCol = collection(db, "tools");
    const toolSnapshot = await getDocs(toolsCol);
    const toolList = toolSnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            name: data.name || "",
            category: data.category || "",
            price: data.price || 0,
            imageUrl: data.imageUrl,
            rating: data.rating || 0,
            reviews: data.reviews || 0,
            dataAiHint: data.dataAiHint || "tool",
            description: data.description || "",
            ownerId: data.ownerId,
        } as Tool;
    });
    return toolList;
}

export async function getToolsByOwner(ownerId: string): Promise<Tool[]> {
    const toolsCol = collection(db, "tools");
    const q = query(toolsCol, where("ownerId", "==", ownerId));
    const toolSnapshot = await getDocs(q);
    const toolList = toolSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            name: data.name || "",
            status: data.status || "Available",
            earnings: data.earnings || 0,
            price: data.price || 0,
            category: data.category || "",
            imageUrl: data.imageUrl,
            rating: data.rating || 0,
            reviews: data.reviews || 0,
            dataAiHint: data.dataAiHint || "",
            description: data.description || "",
            ownerId: data.ownerId,
        } as Tool;
    });
    return toolList;
}

export async function getToolById(id: string): Promise<Tool | null> {
    const toolRef = doc(db, "tools", id);
    const toolSnap = await getDoc(toolRef);

    if (toolSnap.exists()) {
        const data = toolSnap.data();
        
        // Fetch owner data separately
        let ownerData = null;
        if (data.ownerId) {
            const userRef = doc(db, "users", data.ownerId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const user = userSnap.data();
                ownerData = {
                    id: userSnap.id,
                    name: user.displayName || "Unknown User",
                    avatarUrl: user.photoURL || "",
                };
            }
        }
        
        return {
            id: toolSnap.id,
            name: data.name || "",
            category: data.category || "",
            price: data.price || 0,
            imageUrl: data.imageUrl,
            rating: data.rating || 0,
            reviews: data.reviews || 0,
            dataAiHint: data.dataAiHint || "",
            description: data.description || "",
            minRentDays: data.minRentDays,
            maxRentDays: data.maxRentDays,
            ownerAddress: data.ownerAddress,
            deliveryAvailable: data.deliveryAvailable,
            deliveryRadius: data.deliveryRadius,
            owner: ownerData || { id: "", name: "Unknown User", avatarUrl: "" },
            ownerId: data.ownerId,
        } as Tool;
    } else {
        return null;
    }
}
