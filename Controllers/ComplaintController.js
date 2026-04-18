const ComplaintRepository=require("../Repositories/ComplaintRepository");
const ComplaintController={
    SellerComplaint: async (req, res) => {

        const response = await ComplaintRepository.SellerComplaint(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
      CollectorComplaint: async (req, res) => {

        const response = await ComplaintRepository.CollectorComplaint(req.body);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
     GetSellerComplaints: async (req, res) => {

        const response = await ComplaintRepository.GetSellerComplaints();

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
        GetCollectorComplaints: async (req, res) => {

        const response = await ComplaintRepository.GetCollectorComplaints();

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
        ResolveSellerComplaint: async (req, res) => {

        const { complaint_id } = req.body;

        const response = await ComplaintRepository.ResolveSellerComplaint(complaint_id);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    },
        ResolveCollectorComplaint: async (req, res) => {

        const { complaint_id } = req.body;

        const response = await ComplaintRepository.ResolveCollectorComplaint(complaint_id);

        if (response.Status === "OK") {
            res.status(200).json(response);
        } else {
            res.status(400).json(response);
        }

    }

}
module.exports=ComplaintController;