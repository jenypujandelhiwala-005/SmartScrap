const SellerRepository = require("../Repositories/SellerRepository");

const SellerController = {

    RegisterSeller: async (req, res) => {

        const response = await SellerRepository.RegisterSeller(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },

    SellerLogin: async (req, res) => {

        const response = await SellerRepository.SellerLogin(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
     ForgotPassword: async (req, res) => {

        const response = await SellerRepository.ForgotPassword(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }
    },



    ChangePassword: async (req, res) => {

        const response = await SellerRepository.ChangePassword(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }
    },
    BlockSeller: async (req, res) => {

    const response = await SellerRepository.BlockSeller(req.body);

    if (response.Status === "OK") {
        res.status(200).json(response);
    }
    else {
        res.status(400).json(response);
    }

},
ActivateSeller: async (req, res) => {

    const response = await SellerRepository.ActivateSeller(req.body);

    if (response.Status === "OK") {
        res.status(200).json(response);
    }
    else {
        res.status(400).json(response);
    }

},
ChangeProfile: async (req, res) => {

    const response = await SellerRepository.ChangeProfile(req.body);

    if (response.Status === "OK") {
        res.status(200).json(response);
    }
    else {
        res.status(400).json(response);
    }

},
GetProfile: async (req, res) => {

    const response = await SellerRepository.GetProfile(req.body);

    if (response.Status === "OK") {
        res.status(200).json(response);
    }
    else {
        res.status(400).json(response);
    }

},
ListSellers: async (req, res) => {

    const response = await SellerRepository.ListSellers();

    if (response.Status === "OK") {
        res.status(200).json(response);
    }
    else {
        res.status(400).json(response);
    }

},
ListSellersWithStock : async (req, res) => {
  const result = await SellerRepository.ListSellersWithStock();
  res.send(result);
},
 AddStock:async(req,res)=>{
        try{
           const data=req.body;
           const response=await SellerRepository.AddStock(data);
           if(response.status==="OK"){
            res.status(200).json(response);
           }
           else{
            res.status(400).json(response);
           }
        }
        catch(error){
            res.status(500).json({
                Status:"Error",
                Message:error.message
            });
        }
    }

};

module.exports = SellerController;