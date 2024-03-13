from partial_json_parser import loads

# Appears partial json dosnt parse the string correctly when it doesnt have " at the start and end of the string
# impressive
raw_json = '{"name": "get_with_params", "params": { "url": "https://api-david.aleria.cloud/retrieve", "query": "research paper", "doc_ids": [ynxgAWSY5D,x32AdQ2rbd,qpmuz2DfSQ,iNtfgGdxs-,L__-rbOo5s,UGVXr7P1GY,Um_QXOPpzh]}}'

loads(raw_json)
