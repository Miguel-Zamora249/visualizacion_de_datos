# import pandas as pd

# # Carga el archivo original
# df = pd.read_csv('datos/Environment_Temperature_change_E_All_Data_NOFLAG.csv', encoding='latin1')


# # Filtra solo la fila para 'Temperature change' y 'World'
# df_filtrado = df[(df['Element'] == 'Temperature change') & (df['Area'] == 'World')]

# # Transforma columnas de años (Y1961, Y1962, ...) a formato largo
# df_largo = df_filtrado.melt(
#     id_vars=['Area', 'Element'], 
#     value_vars=[col for col in df.columns if col.startswith('Y')],
#     var_name='Year', value_name='Value'
# )

# # Limpia la columna 'Year' para que quede solo el número
# df_largo['Year'] = df_largo['Year'].str.replace('Y', '').astype(int)

# # Filtra valores nulos o NaN
# df_largo = df_largo.dropna(subset=['Value'])

# # Guarda el CSV limpio
# df_largo.to_csv('datos/environment_temperature_clean.csv', index=False)

# print("Archivo limpio generado en: datos/environment_temperature_clean.csv")

# import pandas as pd

# # Cargar el archivo limpio
# df = pd.read_csv('datos/environment_temperature_clean.csv')

# # Agrupar por año y calcular promedio de temperatura
# df_global = df.groupby('Year')['Value'].mean().reset_index()
# df_global.columns = ['Year', 'AvgTemperatureChange']

# # Guardar el nuevo CSV
# df_global.to_csv('datos/temperatura_global_anual.csv', index=False)

# print("Archivo global por año generado en: datos/temperatura_global_anual.csv")

# import pandas as pd

# # Carga el archivo original
# df = pd.read_csv('datos/Environment_Temperature_change_E_All_Data_NOFLAG.csv', encoding='latin1')

# # Filtra por 'Temperature change' y excluye 'World'
# df_paises = df[(df['Element'] == 'Temperature change') & (df['Area'] != 'World')]

# # Convierte columnas de años (Y1961, Y1962, ...) a formato largo
# df_largo = df_paises.melt(
#     id_vars=['Area', 'Element'], 
#     value_vars=[col for col in df.columns if col.startswith('Y')],
#     var_name='Year', value_name='Value'
# )

# # Limpia la columna 'Year'
# df_largo['Year'] = df_largo['Year'].str.replace('Y', '').astype(int)

# # Elimina filas con valores nulos
# df_largo = df_largo.dropna(subset=['Value'])

# # Guarda el dataset
# df_largo.to_csv('datos/temperature_by_country.csv', index=False)

# print("✅ Dataset guardado: temperature_by_country.csv")

# import pandas as pd

# # Carga el dataset anterior
# df = pd.read_csv('datos/temperature_by_country.csv')

# # Filtra el año 2019
# df_2019 = df[df['Year'] == 2019]

# # Calcula el promedio por país (por si hay más de una entrada por país)
# df_rank = df_2019.groupby('Area')['Value'].mean().reset_index()

# # Ordena de mayor a menor
# df_rank = df_rank.sort_values(by='Value', ascending=False)

# # Guarda el ranking
# df_rank.to_csv('datos/top_affected_2019.csv', index=False)

# print("✅ Dataset guardado: top_affected_2019.csv")

# import pandas as pd

# # Carga datasets
# df_temp = pd.read_csv('datos/temperature_by_country.csv')
# df_map = pd.read_csv('datos/country_continent_map.csv')  # Debes crearlo

# # Une ambos por país
# df_merge = pd.merge(df_temp, df_map, how='left', left_on='Area', right_on='Country')

# # Elimina los que no tienen continente asignado
# df_merge = df_merge.dropna(subset=['Continent'])

# # Agrupa por continente y año
# df_continent = df_merge.groupby(['Continent', 'Year'])['Value'].mean().reset_index()

# # Guarda dataset
# df_continent.to_csv('datos/temperature_by_continent.csv', index=False)

# print("✅ Dataset guardado: temperature_by_continent.csv")
# import pandas as pd

# # Cargar el archivo limpio
# df = pd.read_csv('datos/temperature_by_country.csv')

# # Agrupar por país y año, calcular promedio de temperatura
# df_promedio = df.groupby(['Area', 'Year'])['Value'].mean().reset_index()

# # Renombrar columnas para claridad
# df_promedio.rename(columns={
#     'Area': 'Country',
#     'Value': 'TemperatureChange'
# }, inplace=True)

# # Guardar archivo final listo para el mapa
# df_promedio.to_csv('datos/temperature_by_country_avg.csv', index=False)

# print("✅ Archivo con promedio de temperatura generado: datos/temperature_by_country_avg.csv")

import pandas as pd

# Cargar datos temperatura (limpio)
df_temp = pd.read_csv('datos/temperature_by_country.csv')

# Agrupar por país y año para obtener promedio
df_promedio = df_temp.groupby(['Area', 'Year'])['Value'].mean().reset_index()

# Renombrar columnas para facilitar unión
df_promedio.rename(columns={'Area': 'Country', 'Value': 'TemperatureChange'}, inplace=True)

# Cargar datos de coordenadas
df_coords = pd.read_csv('datos/countries_codes_and_coordinates.csv')

# Limpiar Latitude y Longitude de comillas y espacios
df_coords['Latitude (average)'] = df_coords['Latitude (average)'].astype(str).str.replace('"', '').str.strip()
df_coords['Longitude (average)'] = df_coords['Longitude (average)'].astype(str).str.replace('"', '').str.strip()

# Convertir a float
df_coords['Latitude (average)'] = df_coords['Latitude (average)'].astype(float)
df_coords['Longitude (average)'] = df_coords['Longitude (average)'].astype(float)

# Quitar espacios y comillas del nombre de país en coords (por si acaso)
df_coords['Country'] = df_coords['Country'].astype(str).str.strip().str.replace('"', '')

# Unir temperatura con coordenadas usando columna Country
df_final = pd.merge(df_promedio, df_coords[['Country', 'Latitude (average)', 'Longitude (average)']],
                    on='Country', how='left')

# Renombrar columnas para simplificar uso
df_final.rename(columns={
    'Latitude (average)': 'Latitude',
    'Longitude (average)': 'Longitude'
}, inplace=True)

# Guardar CSV limpio final
df_final.to_csv('datos/temperature_country_with_coords.csv', index=False)

print("✅ Archivo final generado: datos/temperature_country_with_coords.csv")
