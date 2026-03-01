import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras import layers, models


IMG_SIZE = 150
BATCH_SIZE = 32


train_datagen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2   
)


train_generator = train_datagen.flow_from_directory(
    "dataset",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="training"
)

# DEBUG: print discovered classes and fail early if only one class found
print('Discovered class indices (training):', train_generator.class_indices)
num_classes = train_generator.num_classes
print('Number of classes (training):', num_classes)
if num_classes < 2:
    raise SystemExit('ERROR: need at least 2 top-level class folders under "dataset". Found: {}'.format(num_classes))

validation_generator = train_datagen.flow_from_directory(
    "dataset",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="validation"
)

print('Discovered class indices (validation):', validation_generator.class_indices)


model = models.Sequential([
    layers.Conv2D(32, (3,3), activation='relu', input_shape=(IMG_SIZE, IMG_SIZE, 3)),
    layers.MaxPooling2D(2,2),

    layers.Conv2D(64, (3,3), activation='relu'),
    layers.MaxPooling2D(2,2),

    layers.Conv2D(128, (3,3), activation='relu'),
    layers.MaxPooling2D(2,2),

    layers.Flatten(),
    layers.Dense(128, activation='relu'),
    layers.Dense(train_generator.num_classes, activation='softmax')  # auto detects number of folders
])


model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)


model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=15
)


model.save("food_waste_model.h5")

print("✅ Training Complete! Model saved.")