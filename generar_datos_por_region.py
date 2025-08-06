import pandas as pd

# Cargar datos por país
df_temp = pd.read_csv('datos/environment_temperature_country_clean.csv')

# Cargar el mapa país-continente
df_continente = pd.read_csv('datos/country_continent_map.csv')

# Unir ambos datasets por nombre de país
df_merged = pd.merge(df_temp, df_continente, how='left', left_on='Area', right_on='Country')

# Verificamos si hay países sin continente (opcional, para debug)
faltantes = df_merged[df_merged['Continent'].isna()]
if not faltantes.empty:
    print("⚠️ Países sin continente asignado:")
    print(faltantes['Area'].unique())

# Agrupar por continente y año, calcular promedio
df_region = df_merged.groupby(['Continent', 'Year'], as_index=False)['Value'].mean()

# Guardar el nuevo dataset
df_region.to_csv('datos/environment_temperature_by_region.csv', index=False)

print("✅ Archivo por región generado en: datos/environment_temperature_by_region.csv")
